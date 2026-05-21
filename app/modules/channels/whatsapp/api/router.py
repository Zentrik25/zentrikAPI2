from __future__ import annotations

import json
import uuid

from fastapi import APIRouter, Depends, File, Query, Request, Response, UploadFile, status
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.channels.whatsapp.api.schemas import (
    DisconnectWhatsAppConfigRequest,
    ManualConnectRequest,
    SendTextRequest,
    UpdateBusinessProfileRequest,
    WhatsAppBusinessProfileResponse,
    WhatsAppConfigResponse,
    WhatsAppMessageResponse,
    WhatsAppOAuthUrlResponse,
)
from app.modules.channels.whatsapp.application.commands.connect_manual import (
    ConnectManualCommand,
    ConnectManualHandler,
)
from app.modules.channels.whatsapp.application.services.whatsapp_app_service import (
    WhatsAppAppService,
)
from app.modules.channels.whatsapp.domain.messaging_gateway import (
    WhatsAppMessagingGateway,
)
from app.modules.channels.whatsapp.domain.webhook_verifier import (
    verify_signature,
    verify_subscribe_challenge,
)
from app.modules.channels.whatsapp.infrastructure.http_messaging_gateway import (
    HttpWhatsAppMessagingGateway,
)
from app.modules.channels.whatsapp.infrastructure.stub_messaging_gateway import (
    StubWhatsAppMessagingGateway,
)
from app.modules.channels.whatsapp.infrastructure.models import WhatsAppConfigModel
from app.modules.agents.infrastructure.auto_reply_sink import (
    AutoReplyChannelEventSink,
)
from app.modules.inbox.infrastructure.channel_event_sink import (
    SqlInboxChannelEventSink,
)
from app.shared.db.session import get_async_session_factory
from app.modules.onboarding.application.services.onboarding_app_service import (
    OnboardingAppService,
)
from app.modules.onboarding.domain.meta_gateway import MetaGateway
from app.modules.onboarding.api.router import get_meta_gateway
from app.modules.tenants.infrastructure.models import WorkspaceModel
from app.shared.api.deps import get_current_user_id, get_db_session
from app.shared.api.errors import forbidden, not_found, unprocessable
from app.shared.api.responses import success_response
from app.shared.clients.meta import (
    build_oauth_url,
    get_business_profile,
    revoke_access_token,
    update_business_profile,
    upload_profile_picture,
)
from app.shared.kernel.exceptions import ValidationException
from app.shared.kernel.config import settings
from app.shared.kernel.logging import get_logger
from app.shared.kernel.security import decrypt_token as _decrypt_token

router = APIRouter(prefix="/channels/whatsapp", tags=["WhatsApp"])


def _decrypt_access_token(encrypted: str) -> str:
    try:
        return _decrypt_token(encrypted)
    except Exception as exc:
        raise ValidationException(
            "WhatsApp token is corrupted. Please reconnect WhatsApp."
        ) from exc

logger = get_logger(__name__)

_gateway_singleton: WhatsAppMessagingGateway | None = None


def _resolve_gateway() -> WhatsAppMessagingGateway:
    global _gateway_singleton
    if _gateway_singleton is None:
        if settings.meta_app_secret:
            _gateway_singleton = HttpWhatsAppMessagingGateway()
        else:
            _gateway_singleton = StubWhatsAppMessagingGateway()
    return _gateway_singleton


async def get_messaging_gateway() -> WhatsAppMessagingGateway:
    return _resolve_gateway()


def _webhook_status(config: WhatsAppConfigModel) -> str:
    return "healthy" if config.status == "active" else "unknown"


def _config_response(config: WhatsAppConfigModel) -> dict:
    return WhatsAppConfigResponse(
        waba_id=config.waba_id,
        phone_number_id=config.phone_number_id,
        display_phone_number=config.display_phone_number,
        status=config.status,
        business_id=config.business_id,
        webhook_status=_webhook_status(config),
        created_at=config.created_at,
    ).model_dump()


async def _get_current_workspace_id(
    db: AsyncSession, user_id: uuid.UUID
) -> uuid.UUID:
    result = await db.execute(
        select(WorkspaceModel.id)
        .where(WorkspaceModel.owner_user_id == user_id)
        .order_by(WorkspaceModel.created_at.asc())
        .limit(1)
    )
    workspace_id = result.scalar_one_or_none()
    if workspace_id is None:
        raise not_found("Workspace not found")
    return workspace_id


async def _get_current_config(
    db: AsyncSession, user_id: uuid.UUID
) -> WhatsAppConfigModel:
    result = await db.execute(
        select(WhatsAppConfigModel)
        .join(WorkspaceModel, WorkspaceModel.id == WhatsAppConfigModel.tenant_id)
        .where(WorkspaceModel.owner_user_id == user_id)
        .order_by(WhatsAppConfigModel.created_at.desc())
        .limit(1)
    )
    config = result.scalar_one_or_none()
    if config is None:
        raise not_found("WhatsApp config not found")
    return config


@router.get("/config")
async def get_config(
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    config = await _get_current_config(db, user_id)
    return success_response(
        message="WhatsApp config retrieved",
        data=_config_response(config),
    )


@router.delete("/config")
async def disconnect_config(
    body: DisconnectWhatsAppConfigRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    if body.confirm is not True:
        raise unprocessable("Confirmation is required")

    config = await _get_current_config(db, user_id)
    token = config.access_token_encrypted
    if token:
        try:
            await revoke_access_token(access_token=token)
        except Exception:
            logger.exception(
                "whatsapp_config_token_revoke_failed",
                config_id=str(config.id),
            )

    await db.execute(
        update(WhatsAppConfigModel)
        .where(WhatsAppConfigModel.id == config.id)
        .values(
            status="disabled",
            phone_number_id=None,
            access_token_encrypted=None,
        )
    )
    await db.flush()

    return success_response(
        message="WhatsApp config disconnected",
        data=None,
    )


@router.post("/config/manual")
async def connect_manual(
    body: ManualConnectRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    workspace_id = await _get_current_workspace_id(db, user_id)
    handler = ConnectManualHandler(db)
    config = await handler.handle(
        ConnectManualCommand(
            workspace_id=workspace_id,
            waba_id=body.waba_id,
            phone_number_id=body.phone_number_id,
            access_token=body.access_token,
            display_phone_number=body.display_phone_number,
            business_id=body.business_id,
        )
    )
    return success_response(
        message="WhatsApp configured successfully",
        data=WhatsAppConfigResponse(
            waba_id=config.waba_id,
            phone_number_id=config.phone_number_id,
            display_phone_number=config.display_phone_number,
            status=config.status.value,
            business_id=config.business_id,
            webhook_status="healthy",
            created_at=config.created_at,
        ).model_dump(),
    )


@router.get("/oauth-url")
async def get_oauth_url(
    redirect_uri: str = Query(..., min_length=1, max_length=512),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
    meta: MetaGateway = Depends(get_meta_gateway),
):
    workspace_id = await _get_current_workspace_id(db, user_id)
    svc = OnboardingAppService(db, meta_gateway=meta)
    session = await svc.start(workspace_id=workspace_id, actor_user_id=user_id)
    try:
        url = build_oauth_url(
            state_token=session.state_token,
            redirect_uri=redirect_uri,
        )
    except Exception:
        raise not_found("Meta OAuth is not configured")

    return success_response(
        message="WhatsApp OAuth URL generated",
        data=WhatsAppOAuthUrlResponse(url=url).model_dump(),
    )


@router.get("/webhook")
async def verify_webhook(
    hub_mode: str | None = Query(default=None, alias="hub.mode"),
    hub_verify_token: str | None = Query(default=None, alias="hub.verify_token"),
    hub_challenge: str | None = Query(default=None, alias="hub.challenge"),
):
    """Meta subscription handshake. Echoes `hub.challenge` if the verify
    token matches, otherwise responds 403.
    """
    challenge = verify_subscribe_challenge(
        mode=hub_mode,
        token=hub_verify_token,
        challenge=hub_challenge,
        expected_token=settings.whatsapp_webhook_verify_token,
    )
    if challenge is None:
        raise forbidden("Webhook verification failed")
    return Response(content=challenge, media_type="text/plain")


@router.post("/webhook")
async def receive_webhook(
    request: Request,
    db: AsyncSession = Depends(get_db_session),
):
    """Inbound message + status webhook from Meta.

    Always returns 200 quickly. The signature is verified against the raw
    body using `META_APP_SECRET`. Parsing and persistence errors are
    swallowed and logged so Meta does not pile up redelivery attempts.
    """
    raw = await request.body()

    if not verify_signature(
        raw_body=raw,
        signature_header=request.headers.get("x-hub-signature-256"),
        app_secret=settings.meta_app_secret,
    ):
        # Refusing the request itself is fine — Meta will surface the 403
        # in their delivery dashboard. We log for ops visibility.
        logger.warning("whatsapp_webhook_invalid_signature")
        raise forbidden("Invalid webhook signature")

    try:
        payload = json.loads(raw or b"{}")
    except json.JSONDecodeError:
        logger.warning("whatsapp_webhook_malformed_json", body_len=len(raw))
        return {"success": True, "message": "ignored"}

    from app.modules.admin.infrastructure.kill_switch import is_webhook_processing_enabled

    if not await is_webhook_processing_enabled(db):
        logger.info("whatsapp_webhook_skipped_kill_switch")
        return {"success": True, "message": "webhook processing disabled"}

    try:
        svc = WhatsAppAppService(
            db,
            event_sink=AutoReplyChannelEventSink(
                inbox_sink=SqlInboxChannelEventSink(db),
                session_factory=get_async_session_factory(),
                gateway=_resolve_gateway(),
            ),
        )
        result = await svc.handle_inbound_webhook(
            payload if isinstance(payload, dict) else {}
        )
        logger.info(
            "whatsapp_webhook_processed",
            received=result.received,
            duplicates=result.duplicates,
            statuses_applied=result.statuses_applied,
            statuses_unmatched=result.statuses_unmatched,
            parse_errors=result.parse_errors,
        )
    except Exception:
        # Never let an internal error become a 5xx — Meta will retry.
        logger.exception("whatsapp_webhook_handler_error")

    return {"success": True}


@router.post("/send", status_code=status.HTTP_201_CREATED)
async def send_message(
    body: SendTextRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
    gateway: WhatsAppMessagingGateway = Depends(get_messaging_gateway),
):
    workspace_id = await _get_current_workspace_id(db, user_id)
    svc = WhatsAppAppService(
        db, gateway=gateway, event_sink=SqlInboxChannelEventSink(db)
    )
    message = await svc.send_text(
        workspace_id=workspace_id,
        actor_user_id=user_id,
        to_phone=body.phone_number,
        body=body.message,
    )
    return success_response(
        message="Message queued for delivery",
        data={"message": WhatsAppMessageResponse.model_validate(message)},
    )


# ── Business profile ──────────────────────────────────────────────────────────

_ALLOWED_PROFILE_PIC_TYPES = {"image/jpeg", "image/png"}
_MAX_PROFILE_PIC_BYTES = 5 * 1024 * 1024


@router.get("/profile")
async def get_profile(
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    config = await _get_current_config(db, user_id)
    if not config.access_token_encrypted or not config.phone_number_id:
        raise not_found("WhatsApp is not fully configured")

    token = _decrypt_access_token(config.access_token_encrypted)
    profile = await get_business_profile(
        access_token=token,
        phone_number_id=config.phone_number_id,
    )
    return success_response(
        message="Business profile retrieved",
        data=WhatsAppBusinessProfileResponse(**profile).model_dump(),
    )


@router.patch("/profile")
async def update_profile(
    body: UpdateBusinessProfileRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    config = await _get_current_config(db, user_id)
    if not config.access_token_encrypted or not config.phone_number_id:
        raise not_found("WhatsApp is not fully configured")

    token = _decrypt_access_token(config.access_token_encrypted)
    await update_business_profile(
        access_token=token,
        phone_number_id=config.phone_number_id,
        about=body.about,
        address=body.address,
        description=body.description,
        email=body.email,
        websites=body.websites,
        vertical=body.vertical,
    )
    profile = await get_business_profile(
        access_token=token,
        phone_number_id=config.phone_number_id,
    )
    return success_response(
        message="Business profile updated",
        data=WhatsAppBusinessProfileResponse(**profile).model_dump(),
    )


@router.post("/profile/picture")
async def upload_profile_picture_endpoint(
    file: UploadFile = File(...),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    if file.content_type not in _ALLOWED_PROFILE_PIC_TYPES:
        raise ValidationException("Only JPEG and PNG images are allowed")

    file_bytes = await file.read()
    if len(file_bytes) > _MAX_PROFILE_PIC_BYTES:
        raise ValidationException("Profile picture must be smaller than 5 MB")

    config = await _get_current_config(db, user_id)
    if not config.access_token_encrypted or not config.phone_number_id:
        raise not_found("WhatsApp is not fully configured")

    if not settings.meta_app_id:
        raise not_found("META_APP_ID is not configured")

    token = _decrypt_access_token(config.access_token_encrypted)

    handle = await upload_profile_picture(
        access_token=token,
        app_id=settings.meta_app_id,
        file_bytes=file_bytes,
        mime_type=file.content_type or "image/jpeg",
        file_name=file.filename or "profile.jpg",
    )
    await update_business_profile(
        access_token=token,
        phone_number_id=config.phone_number_id,
        profile_picture_handle=handle,
    )
    profile = await get_business_profile(
        access_token=token,
        phone_number_id=config.phone_number_id,
    )
    return success_response(
        message="Profile picture updated",
        data=WhatsAppBusinessProfileResponse(**profile).model_dump(),
    )
