"""Composite event-sink adapter that fans out channel events to the
inbox AND triggers the auto-reply pipeline for inbound messages.

Wire this in place of the bare ``SqlInboxChannelEventSink`` when the
auto-reply feature is enabled.
"""

from __future__ import annotations

import asyncio
import uuid
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.modules.agents.application.services.reply_pipeline import AutoReplyPipeline
from app.modules.channels.whatsapp.domain.messaging_gateway import (
    WhatsAppMessagingGateway,
)
from app.modules.channels.whatsapp.infrastructure.repository import (
    SqlWhatsAppConfigRepository,
)
from app.modules.inbox.infrastructure.channel_event_sink import (
    SqlInboxChannelEventSink,
)
from app.shared.kernel.logging import get_logger
from app.shared.kernel.security import decrypt_token

logger = get_logger(__name__)


def _make_send_outbound(
    session: AsyncSession,
    gateway: WhatsAppMessagingGateway,
):
    """Build a send-outbound closure that uses the pipeline's own session."""
    async def _send(tenant_id: uuid.UUID, to_phone: str, text: str) -> str | None:
        repo = SqlWhatsAppConfigRepository(session)
        config = await repo.find_by_workspace(tenant_id)
        if config is None or not config.access_token_encrypted or not config.phone_number_id:
            logger.warning(
                "auto_reply_no_whatsapp_config",
                tenant_id=str(tenant_id),
            )
            return None
        try:
            result = await gateway.send_text(
                access_token=decrypt_token(config.access_token_encrypted),
                phone_number_id=config.phone_number_id,
                to_phone=to_phone,
                body=text,
            )
            return result.wamid
        except Exception:
            logger.exception(
                "auto_reply_gateway_send_failed",
                tenant_id=str(tenant_id),
                to_phone=to_phone[-4:],
            )
            return None

    return _send


class AutoReplyChannelEventSink:
    """Wraps the inbox event sink and fires the auto-reply pipeline.

    Inbound flow:
    1. Write to inbox (conversation + message) via the inner sink.
    2. Fire the auto-reply pipeline as a background task.

    Outbound and status-update events pass through to the inbox sink
    without triggering auto-reply.

    The pipeline runs in a **new** DB session obtained from the factory
    so it is fully independent of the webhook's request-scoped session.
    Failures in the pipeline are logged but never raised — the webhook
    must always return 200.

    Usage in the WhatsApp router::

        inbox_sink = SqlInboxChannelEventSink(db)
        auto_sink = AutoReplyChannelEventSink(
            inbox_sink=inbox_sink,
            session_factory=session_factory,
            gateway=gateway,
        )
    """

    def __init__(
        self,
        *,
        inbox_sink: SqlInboxChannelEventSink,
        session_factory: async_sessionmaker[AsyncSession],
        gateway: WhatsAppMessagingGateway | None = None,
    ) -> None:
        self._inbox = inbox_sink
        self._session_factory = session_factory
        self._gateway = gateway

    async def on_channel_inbound(
        self,
        *,
        tenant_id: uuid.UUID,
        channel: str,
        customer_phone: str,
        business_phone: str | None,
        channel_message_id: str | None,
        text_body: str | None,
        message_type: str,
        raw_payload: dict[str, Any],
        contact_name: str | None = None,
    ) -> None:
        # Step 1: Always write to inbox first.
        await self._inbox.on_channel_inbound(
            tenant_id=tenant_id,
            channel=channel,
            customer_phone=customer_phone,
            business_phone=business_phone,
            channel_message_id=channel_message_id,
            text_body=text_body,
            message_type=message_type,
            raw_payload=raw_payload,
            contact_name=contact_name,
        )

        # Step 2: Fire auto-reply for text messages (skip media, locations, etc.).
        if message_type not in ("text", "interactive"):
            return
        if not text_body or not text_body.strip():
            return
        if not business_phone:
            logger.warning(
                "auto_reply_skip_no_business_phone",
                tenant_id=str(tenant_id),
                customer_phone=customer_phone[-4:],
            )
            return

        # Fire-and-forget in a background task with its own DB session.
        asyncio.create_task(
            self._run_pipeline(
                tenant_id=tenant_id,
                customer_phone=customer_phone,
                business_phone=business_phone,
                inbound_text=text_body,
            )
        )

    async def on_channel_outbound(self, **kwargs: Any) -> None:
        # Pass through — no auto-reply on outbound events.
        await self._inbox.on_channel_outbound(**kwargs)

    async def on_channel_status_update(self, **kwargs: Any) -> None:
        # Pass through — no auto-reply on status updates.
        await self._inbox.on_channel_status_update(**kwargs)

    async def _run_pipeline(
        self,
        *,
        tenant_id: uuid.UUID,
        customer_phone: str,
        business_phone: str,
        inbound_text: str,
    ) -> None:
        """Run the auto-reply pipeline in a dedicated DB session."""
        try:
            async with self._session_factory() as session:
                send_outbound = (
                    _make_send_outbound(session, self._gateway)
                    if self._gateway is not None
                    else None
                )
                pipeline = AutoReplyPipeline(
                    session,
                    send_outbound=send_outbound,
                )
                result = await pipeline.run(
                    tenant_id=tenant_id,
                    customer_phone=customer_phone,
                    business_phone=business_phone,
                    inbound_text=inbound_text,
                )
                await session.commit()
                logger.info(
                    "auto_reply_pipeline_result",
                    tenant_id=str(tenant_id),
                    action=result.action,
                    reason=result.reason,
                    flags=result.flags,
                )
        except Exception:
            logger.exception(
                "auto_reply_pipeline_crash",
                tenant_id=str(tenant_id),
                customer_phone=customer_phone[-4:],
            )
