from __future__ import annotations

import uuid
from datetime import datetime, timezone

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.billing.domain.models import BillingPlan, PaynowTransaction, UserSubscription


class BillingPlanRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def list_active(self) -> list[BillingPlan]:
        result = await self._session.execute(
            select(BillingPlan)
            .where(BillingPlan.is_active.is_(True))
            .order_by(BillingPlan.price)
        )
        return list(result.scalars().all())

    async def get_by_id(self, plan_id: uuid.UUID) -> BillingPlan | None:
        result = await self._session.execute(
            select(BillingPlan).where(
                BillingPlan.id == plan_id, BillingPlan.is_active.is_(True)
            )
        )
        return result.scalar_one_or_none()

    async def get_by_slug(self, slug: str) -> BillingPlan | None:
        result = await self._session.execute(
            select(BillingPlan).where(
                BillingPlan.slug == slug, BillingPlan.is_active.is_(True)
            )
        )
        return result.scalar_one_or_none()

    async def get_free_plan(self) -> BillingPlan | None:
        result = await self._session.execute(
            select(BillingPlan).where(
                BillingPlan.is_free.is_(True), BillingPlan.is_active.is_(True)
            )
        )
        return result.scalar_one_or_none()

    async def save(self, plan: BillingPlan) -> BillingPlan:
        self._session.add(plan)
        await self._session.flush()
        await self._session.refresh(plan)
        return plan


class UserSubscriptionRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_by_user(self, user_id: uuid.UUID) -> UserSubscription | None:
        result = await self._session.execute(
            select(UserSubscription).where(UserSubscription.user_id == user_id)
        )
        return result.scalar_one_or_none()

    async def upsert(
        self,
        user_id: uuid.UUID,
        plan_id: uuid.UUID,
        status: str,
        started_at: datetime,
        expires_at: datetime | None,
    ) -> UserSubscription:
        existing = await self.get_by_user(user_id)
        now = datetime.now(timezone.utc)
        if existing is not None:
            existing.plan_id = plan_id
            existing.status = status
            existing.started_at = started_at
            existing.expires_at = expires_at
            existing.updated_at = now
            await self._session.flush()
            await self._session.refresh(existing)
            return existing
        sub = UserSubscription(
            user_id=user_id,
            plan_id=plan_id,
            status=status,
            started_at=started_at,
            expires_at=expires_at,
        )
        self._session.add(sub)
        await self._session.flush()
        await self._session.refresh(sub)
        return sub


class PaynowTransactionRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def create(
        self,
        user_id: uuid.UUID,
        reference: str,
        amount: float,
        payment_method: str,
    ) -> PaynowTransaction:
        txn = PaynowTransaction(
            user_id=user_id,
            reference=reference,
            amount=amount,
            payment_method=payment_method,
            status="pending",
        )
        self._session.add(txn)
        await self._session.flush()
        await self._session.refresh(txn)
        return txn

    async def get_by_reference(self, reference: str) -> PaynowTransaction | None:
        result = await self._session.execute(
            select(PaynowTransaction).where(PaynowTransaction.reference == reference)
        )
        return result.scalar_one_or_none()

    async def get_latest_for_user(self, user_id: uuid.UUID) -> PaynowTransaction | None:
        result = await self._session.execute(
            select(PaynowTransaction)
            .where(PaynowTransaction.user_id == user_id)
            .order_by(PaynowTransaction.created_at.desc())
            .limit(1)
        )
        return result.scalar_one_or_none()

    async def update_status(
        self,
        reference: str,
        status: str,
        poll_url: str | None = None,
        paynow_reference: str | None = None,
        payment_method: str | None = None,
        subscription_id: uuid.UUID | None = None,
    ) -> None:
        now = datetime.now(timezone.utc)
        values: dict = {"status": status, "updated_at": now}
        if poll_url is not None:
            values["poll_url"] = poll_url
        if paynow_reference is not None:
            values["paynow_reference"] = paynow_reference
        if payment_method is not None:
            values["payment_method"] = payment_method
        if subscription_id is not None:
            values["subscription_id"] = subscription_id
        await self._session.execute(
            update(PaynowTransaction)
            .where(PaynowTransaction.reference == reference)
            .values(**values)
        )
        await self._session.flush()
