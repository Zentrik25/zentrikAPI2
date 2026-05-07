from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.customers.api.schemas import (
    CustomerListResponse,
    CustomerProfileResponse,
    PaginationMeta,
    UpdateCustomerProfileRequest,
)
from app.modules.customers.application.services.customer_profile_service import (
    CustomerProfileService,
)
from app.shared.api.deps import get_current_user_id, get_db_session
from app.shared.api.responses import success_response

router = APIRouter(prefix="/customers", tags=["Customers"])


@router.get("")
async def list_customers(
    workspace_id: uuid.UUID = Query(...),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    svc = CustomerProfileService(db)
    profiles, total = await svc.list_profiles(
        workspace_id=workspace_id,
        actor_user_id=user_id,
        limit=limit,
        offset=offset,
    )
    return success_response(
        message="Customers retrieved",
        data=CustomerListResponse(
            items=[CustomerProfileResponse.model_validate(p) for p in profiles],
            meta=PaginationMeta(total=total, limit=limit, offset=offset),
        ).model_dump(mode="json"),
    )


@router.get("/{customer_id}")
async def get_customer(
    customer_id: uuid.UUID,
    workspace_id: uuid.UUID = Query(...),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    svc = CustomerProfileService(db)
    profile = await svc.get_profile(
        workspace_id=workspace_id,
        actor_user_id=user_id,
        customer_id=customer_id,
    )
    return success_response(
        message="Customer retrieved",
        data={"customer": CustomerProfileResponse.model_validate(profile).model_dump(mode="json")},
    )


@router.patch("/{customer_id}")
async def update_customer(
    customer_id: uuid.UUID,
    body: UpdateCustomerProfileRequest,
    workspace_id: uuid.UUID = Query(...),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    svc = CustomerProfileService(db)
    profile = await svc.update_profile(
        workspace_id=workspace_id,
        actor_user_id=user_id,
        customer_id=customer_id,
        display_name=body.display_name,
        notes_summary=body.notes_summary,
        preferred_language=body.preferred_language,
    )
    return success_response(
        message="Customer updated",
        data={"customer": CustomerProfileResponse.model_validate(profile).model_dump(mode="json")},
    )
