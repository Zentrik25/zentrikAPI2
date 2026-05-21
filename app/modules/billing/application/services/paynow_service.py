from __future__ import annotations

import asyncio
import logging
import uuid
from datetime import datetime, timedelta, timezone
from functools import partial

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.billing.infrastructure.paynow_repository import (
    BillingPlanRepository,
    PaynowTransactionRepository,
    UserSubscriptionRepository,
)
from app.shared.kernel.config import settings
from app.shared.kernel.exceptions import ServiceUnavailableException, ValidationException

logger = logging.getLogger(__name__)

_FEATURES = [
    "Full access to all features",
    "Unlimited usage",
    "Email support",
    "Regular updates",
]

_PLAN_SEEDS = [
    {
        "name": "Free",
        "slug": "free",
        "price": 0.00,
        "description": "Get started for free. No credit card required.",
        "is_free": True,
    },
    {
        "name": "Starter",
        "slug": "starter",
        "price": 29.90,
        "description": "Perfect for growing businesses.",
        "is_free": False,
    },
    {
        "name": "Pro",
        "slug": "pro",
        "price": 39.90,
        "description": "For teams that need more power.",
        "is_free": False,
    },
]


def _generate_reference() -> str:
    return "ZNT-" + uuid.uuid4().hex[:8].upper()


def _validate_phone(phone: str) -> str:
    cleaned = phone.replace(" ", "").replace("-", "")
    if not cleaned.startswith("07") or len(cleaned) != 10 or not cleaned.isdigit():
        raise ValidationException(
            "Phone number must be 10 digits and start with 07 (e.g. 0771234567)"
        )
    return cleaned


def _build_paynow():
    from paynow import Paynow  # type: ignore[import-untyped]

    if not settings.paynow_integration_id or not settings.paynow_integration_key:
        raise ServiceUnavailableException("Paynow is not configured on this server")

    paynow = Paynow(
        settings.paynow_integration_id,
        settings.paynow_integration_key,
        settings.paynow_return_url,
        settings.paynow_result_url,
    )
    return paynow


class PaynowBillingService:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._plans = BillingPlanRepository(session)
        self._subs = UserSubscriptionRepository(session)
        self._txns = PaynowTransactionRepository(session)

    async def initialize_free_subscription(self, user_id: uuid.UUID) -> None:
        existing = await self._subs.get_by_user(user_id)
        if existing is not None:
            return
        free_plan = await self._plans.get_free_plan()
        if free_plan is None:
            logger.warning("Free plan not found in DB — skipping auto-subscription for user %s", user_id)
            return
        await self._subs.upsert(
            user_id=user_id,
            plan_id=free_plan.id,
            status="active",
            started_at=datetime.now(timezone.utc),
            expires_at=None,
        )

    async def list_plans(self) -> list:
        return await self._plans.list_active()

    async def initiate_payment(
        self,
        user_id: uuid.UUID,
        user_email: str,
        plan_id: uuid.UUID,
        payment_method: str,
        phone_number: str | None,
    ) -> dict:
        plan = await self._plans.get_by_id(plan_id)
        if plan is None:
            raise ValidationException("Plan not found")
        if plan.is_free:
            raise ValidationException("Free plan is assigned automatically")

        sub = await self._subs.get_by_user(user_id)
        if sub is not None and sub.status == "active" and str(sub.plan_id) == str(plan_id):
            raise ValidationException("You already have an active subscription for this plan")

        reference = _generate_reference()

        def _do_paynow():
            paynow = _build_paynow()
            auth_email = settings.paynow_merchant_email or user_email
            payment = paynow.create_payment(reference, auth_email)
            payment.add(f"{plan.name} Plan — Monthly", float(plan.price))

            if payment_method in ("ecocash", "onemoney"):
                if not phone_number:
                    raise ValidationException("Phone number is required for mobile payments")
                cleaned_phone = _validate_phone(phone_number)
                return paynow.send_mobile(payment, cleaned_phone, payment_method)
            return paynow.send(payment)

        try:
            loop = asyncio.get_event_loop()
            response = await loop.run_in_executor(None, partial(_do_paynow))
        except (ValidationException, ServiceUnavailableException):
            raise
        except Exception as exc:
            logger.exception("Paynow initiation error: %s", exc)
            raise ServiceUnavailableException("Payment initiation failed") from exc

        if not response.success:
            raw = getattr(response, "data", {})
            error_msg = raw.get("error", "Unknown Paynow error") if isinstance(raw, dict) else "Unknown Paynow error"
            logger.error("Paynow declined payment: %s | raw: %s", error_msg, raw)
            raise ServiceUnavailableException(f"Payment initiation failed: {error_msg}")

        txn = await self._txns.create(
            user_id=user_id,
            reference=reference,
            amount=float(plan.price),
            payment_method=payment_method,
        )

        poll_url = getattr(response, "poll_url", "") or ""
        if poll_url:
            await self._txns.update_status(reference=reference, status="pending", poll_url=poll_url)

        result: dict = {"success": True, "reference": reference}
        if payment_method in ("ecocash", "onemoney"):
            result["poll_url"] = poll_url
            result["method"] = "mobile"
        else:
            result["redirect_url"] = getattr(response, "redirect_url", "")
            result["method"] = "redirect"

        return result

    async def handle_webhook(
        self,
        status: str,
        reference: str,
        paynow_reference: str,
        amount: str,
        method: str,
    ) -> None:
        txn = await self._txns.get_by_reference(reference)
        if txn is None:
            logger.warning("Webhook: unknown reference %s", reference)
            return

        normalized_status = status.lower()

        if normalized_status == "paid":
            plan = await self._plans.get_free_plan()
            sub = await self._subs.get_by_user(txn.user_id)
            plan_id = sub.plan_id if sub else (plan.id if plan else None)

            pending_plan = await self._get_plan_for_amount(float(amount or txn.amount))
            if pending_plan:
                plan_id = pending_plan.id

            if plan_id is None:
                logger.error("Webhook: could not determine plan for reference %s", reference)
                return

            now = datetime.now(timezone.utc)
            updated_sub = await self._subs.upsert(
                user_id=txn.user_id,
                plan_id=plan_id,
                status="active",
                started_at=now,
                expires_at=now + timedelta(days=30),
            )

            await self._txns.update_status(
                reference=reference,
                status="paid",
                paynow_reference=paynow_reference,
                payment_method=method or txn.payment_method,
                subscription_id=updated_sub.id,
            )
        elif normalized_status in ("failed", "cancelled"):
            await self._txns.update_status(reference=reference, status=normalized_status)

    async def _get_plan_for_amount(self, amount: float):
        plans = await self._plans.list_active()
        for p in plans:
            if abs(float(p.price) - amount) < 0.01:
                return p
        return None

    async def check_transaction(self, user_id: uuid.UUID, reference: str) -> dict:
        txn = await self._txns.get_by_reference(reference)
        if txn is None or txn.user_id != user_id:
            raise ValidationException("Transaction not found")

        if txn.status == "paid":
            return {"status": "paid", "paid": True, "plan_activated": True}

        if not txn.poll_url:
            return {"status": txn.status, "paid": False, "plan_activated": False}

        def _do_check():
            paynow = _build_paynow()
            return paynow.check_transaction_status(txn.poll_url)

        try:
            loop = asyncio.get_event_loop()
            status_response = await loop.run_in_executor(None, partial(_do_check))
        except (ServiceUnavailableException,):
            raise
        except Exception as exc:
            logger.exception("Paynow status check error: %s", exc)
            raise ServiceUnavailableException("Payment status check failed") from exc

        if status_response.paid:
            plan = await self._get_plan_for_amount(float(txn.amount))
            plan_id = plan.id if plan else None

            if plan_id:
                now = datetime.now(timezone.utc)
                updated_sub = await self._subs.upsert(
                    user_id=txn.user_id,
                    plan_id=plan_id,
                    status="active",
                    started_at=now,
                    expires_at=now + timedelta(days=30),
                )
                await self._txns.update_status(
                    reference=reference,
                    status="paid",
                    paynow_reference=getattr(status_response, "paynow_reference", ""),
                    subscription_id=updated_sub.id,
                )
            return {"status": "paid", "paid": True, "plan_activated": True}

        return {"status": txn.status, "paid": False, "plan_activated": False}

    async def get_billing_status(self, user_id: uuid.UUID) -> dict:
        sub = await self._subs.get_by_user(user_id)
        txn = await self._txns.get_latest_for_user(user_id)

        if sub is None:
            plan = await self._plans.get_free_plan()
            return {
                "plan_slug": plan.slug if plan else "free",
                "plan_name": plan.name if plan else "Free",
                "price": float(plan.price) if plan else 0.0,
                "status": "active",
                "expires_at": None,
                "days_remaining": None,
                "is_free": True,
                "last_transaction_status": txn.status if txn else None,
            }

        plan = await self._plans.get_by_id(sub.plan_id)
        now = datetime.now(timezone.utc)
        days_remaining: int | None = None
        if sub.expires_at is not None:
            delta = sub.expires_at - now
            days_remaining = max(0, delta.days)

        return {
            "plan_slug": plan.slug if plan else "unknown",
            "plan_name": plan.name if plan else "Unknown",
            "price": float(plan.price) if plan else 0.0,
            "status": sub.status,
            "expires_at": sub.expires_at.isoformat() if sub.expires_at else None,
            "days_remaining": days_remaining,
            "is_free": plan.is_free if plan else False,
            "last_transaction_status": txn.status if txn else None,
        }
