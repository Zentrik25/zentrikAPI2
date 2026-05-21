from __future__ import annotations

import uuid
from dataclasses import dataclass

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.channels.whatsapp.domain.entities import (
    WhatsAppConfig,
    WhatsAppConfigStatus,
)
from app.modules.channels.whatsapp.infrastructure.repository import (
    SqlWhatsAppConfigRepository,
)
from app.shared.clients.meta import MetaAPIError, get_phone_number_info
from app.shared.kernel.exceptions import ValidationException
from app.shared.kernel.security import encrypt_token


@dataclass
class ConnectManualCommand:
    workspace_id: uuid.UUID
    waba_id: str
    phone_number_id: str
    access_token: str
    display_phone_number: str | None = None
    business_id: str | None = None


class ConnectManualHandler:
    def __init__(self, session: AsyncSession) -> None:
        self._repo = SqlWhatsAppConfigRepository(session)

    async def handle(self, cmd: ConnectManualCommand) -> WhatsAppConfig:
        # Validate the token is real and the phone_number_id exists on Meta's side.
        try:
            info = await get_phone_number_info(
                access_token=cmd.access_token,
                phone_number_id=cmd.phone_number_id,
            )
        except MetaAPIError as exc:
            raise ValidationException(
                f"Meta rejected the credentials: {exc.message}"
            ) from exc

        display_phone = cmd.display_phone_number or info.get("display_phone_number")

        config = WhatsAppConfig(
            id=uuid.uuid4(),
            tenant_id=cmd.workspace_id,
            waba_id=cmd.waba_id,
            phone_number_id=cmd.phone_number_id,
            display_phone_number=display_phone,
            business_id=cmd.business_id,
            access_token_encrypted=encrypt_token(cmd.access_token),
            status=WhatsAppConfigStatus.ACTIVE,
        )

        return await self._repo.upsert(config)
