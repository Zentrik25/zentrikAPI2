from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.modules.channels.whatsapp.domain.entities import (
    MessageDirection,
    MessageStatus,
    MessageType,
)


class SendTextRequest(BaseModel):
    phone_number: str = Field(..., min_length=5, max_length=32)
    message: str = Field(..., min_length=1, max_length=4096)


class WhatsAppMessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    workspace_id: uuid.UUID = Field(..., validation_alias="tenant_id")
    direction: MessageDirection
    status: MessageStatus
    message_type: MessageType
    wamid: str | None
    from_phone: str | None
    to_phone: str | None
    text_body: str | None
    error_code: str | None
    error_message: str | None
    created_at: datetime | None
    updated_at: datetime | None


class WhatsAppConfigResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    waba_id: str
    phone_number_id: str | None
    display_phone_number: str | None
    status: str
    business_id: str | None
    webhook_status: str
    created_at: datetime | None


class ManualConnectRequest(BaseModel):
    waba_id: str = Field(..., min_length=1, max_length=64)
    phone_number_id: str = Field(..., min_length=1, max_length=64)
    access_token: str = Field(..., min_length=10, max_length=2048)
    display_phone_number: str | None = Field(default=None, max_length=32)
    business_id: str | None = Field(default=None, max_length=64)


class DisconnectWhatsAppConfigRequest(BaseModel):
    confirm: bool = Field(..., description="Must be true to disconnect WhatsApp")


class WhatsAppOAuthUrlResponse(BaseModel):
    url: str


class WhatsAppBusinessProfileResponse(BaseModel):
    about: str | None = None
    address: str | None = None
    description: str | None = None
    email: str | None = None
    profile_picture_url: str | None = None
    websites: list[str] = Field(default_factory=list)
    vertical: str | None = None


class UpdateBusinessProfileRequest(BaseModel):
    about: str | None = Field(default=None, max_length=139)
    address: str | None = Field(default=None, max_length=256)
    description: str | None = Field(default=None, max_length=512)
    email: str | None = Field(default=None, max_length=128)
    websites: list[str] | None = Field(default=None, max_length=2)
    vertical: str | None = Field(default=None, max_length=64)
