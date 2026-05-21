from __future__ import annotations

import uuid

from pydantic import BaseModel, Field


class PlanResponse(BaseModel):
    id: uuid.UUID
    slug: str
    name: str
    price: float
    description: str
    features: list[str]
    is_free: bool


class PlansListResponse(BaseModel):
    plans: list[PlanResponse]


class SubscribeRequest(BaseModel):
    plan_id: uuid.UUID
    payment_method: str = Field(..., examples=["ecocash", "onemoney", "card"])
    phone_number: str | None = Field(default=None, examples=["0771234567"])


class SubscribeResponse(BaseModel):
    success: bool
    reference: str
    method: str
    poll_url: str | None = None
    redirect_url: str | None = None


class CheckTransactionRequest(BaseModel):
    reference: str


class CheckTransactionResponse(BaseModel):
    status: str
    paid: bool
    plan_activated: bool = False


class BillingStatusResponse(BaseModel):
    plan_slug: str
    plan_name: str
    price: float
    status: str
    expires_at: str | None
    days_remaining: int | None
    is_free: bool
    last_transaction_status: str | None
