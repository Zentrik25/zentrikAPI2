from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.modules.customers.domain.entities import CustomerIntent


class CustomerProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: uuid.UUID
    workspace_id: uuid.UUID = Field(..., validation_alias="tenant_id")
    phone: str
    display_name: str | None
    avatar_url: str | None = None
    preferred_language: str
    notes_summary: str | None
    last_intent: CustomerIntent
    last_seen_at: datetime | None
    escalation_count: int
    total_conversations: int
    created_at: datetime | None
    updated_at: datetime | None


class PaginationMeta(BaseModel):
    total: int
    limit: int
    offset: int


class CustomerListResponse(BaseModel):
    items: list[CustomerProfileResponse]
    meta: PaginationMeta


class UpdateCustomerProfileRequest(BaseModel):
    display_name: str | None = Field(default=None, min_length=1, max_length=255)
    notes_summary: str | None = Field(default=None, max_length=2000)
    preferred_language: str | None = Field(default=None, min_length=2, max_length=16)
