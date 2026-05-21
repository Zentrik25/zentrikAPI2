from __future__ import annotations

import logging
import uuid

from fastapi import APIRouter, Depends, Form, Request, status
from fastapi.responses import PlainTextResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.billing.api.paynow_schemas import (
    BillingStatusResponse,
    CheckTransactionRequest,
    CheckTransactionResponse,
    PlanResponse,
    PlansListResponse,
    SubscribeRequest,
    SubscribeResponse,
)
from app.modules.billing.application.services.paynow_service import PaynowBillingService
from app.shared.api.deps import get_current_user_id, get_db_session
from app.shared.api.responses import success_response
from app.shared.kernel.exceptions import ServiceUnavailableException

logger = logging.getLogger(__name__)

paynow_router = APIRouter(prefix="/billing", tags=["Billing — Paynow"])


@paynow_router.get("/plans", response_model=None)
async def list_plans(db: AsyncSession = Depends(get_db_session)):
    """Return all active billing plans. No authentication required."""
    svc = PaynowBillingService(db)
    plans = await svc.list_plans()
    return success_response(
        message="Plans retrieved",
        data=PlansListResponse(
            plans=[
                PlanResponse(
                    id=p.id,
                    slug=p.slug,
                    name=p.name,
                    price=float(p.price),
                    description=p.description,
                    features=p.features or [],
                    is_free=p.is_free,
                )
                for p in plans
            ]
        ).model_dump(mode="json"),
    )


@paynow_router.post("/subscribe", status_code=status.HTTP_200_OK, response_model=None)
async def subscribe(
    body: SubscribeRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    """Initiate a Paynow payment to subscribe to a paid plan."""
    from app.modules.iam.infrastructure.repository import SqlUserRepository

    user_repo = SqlUserRepository(db)
    user = await user_repo.find_by_id(user_id)
    email = user.email if user else f"{user_id}@zentrik.local"

    svc = PaynowBillingService(db)
    try:
        result = await svc.initiate_payment(
            user_id=user_id,
            user_email=email,
            plan_id=body.plan_id,
            payment_method=body.payment_method,
            phone_number=body.phone_number,
        )
    except ServiceUnavailableException as exc:
        from fastapi.responses import JSONResponse
        return JSONResponse(
            status_code=502,
            content={"success": False, "message": str(exc), "data": None, "error": str(exc)},
        )

    return success_response(
        message="Payment initiated",
        data=SubscribeResponse(**result).model_dump(mode="json"),
    )


@paynow_router.post("/webhook", include_in_schema=False)
async def paynow_webhook(
    request: Request,
    db: AsyncSession = Depends(get_db_session),
):
    """Receive Paynow payment status callbacks (form-encoded POST)."""
    try:
        form = await request.form()
        pay_status = str(form.get("status", ""))
        reference = str(form.get("reference", ""))
        paynow_ref = str(form.get("paynowreference", ""))
        amount = str(form.get("amount", ""))
        method = str(form.get("method", ""))

        svc = PaynowBillingService(db)
        await svc.handle_webhook(
            status=pay_status,
            reference=reference,
            paynow_reference=paynow_ref,
            amount=amount,
            method=method,
        )
        await db.commit()
    except Exception:
        logger.exception("Paynow webhook processing error")
    return PlainTextResponse("OK", status_code=200)


@paynow_router.get("/status", response_model=None)
async def billing_status(
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    """Return the current user's subscription and plan details."""
    svc = PaynowBillingService(db)
    data = await svc.get_billing_status(user_id)
    return success_response(
        message="Billing status retrieved",
        data=BillingStatusResponse(**data).model_dump(mode="json"),
    )


@paynow_router.post("/check-transaction", response_model=None)
async def check_transaction(
    body: CheckTransactionRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    """Manually poll Paynow for a transaction's payment status."""
    svc = PaynowBillingService(db)
    try:
        result = await svc.check_transaction(user_id=user_id, reference=body.reference)
    except ServiceUnavailableException as exc:
        from fastapi.responses import JSONResponse
        return JSONResponse(
            status_code=502,
            content={"success": False, "message": str(exc), "data": None, "error": str(exc)},
        )

    if result.get("paid"):
        await db.commit()

    return success_response(
        message="Transaction status checked",
        data=CheckTransactionResponse(**result).model_dump(mode="json"),
    )
