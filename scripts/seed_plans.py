"""Seed the three billing plans (Free, Starter, Pro) if they don't already exist.

Run from the project root:
    python scripts/seed_plans.py
"""
from __future__ import annotations

import asyncio
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker

from app.modules.billing.domain.models import BillingPlan  # noqa: F401 — registers with Base
from app.shared.kernel.config import settings

_FEATURES = [
    "Full access to all features",
    "Unlimited usage",
    "Email support",
    "Regular updates",
]

_PLANS = [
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


async def seed(session: AsyncSession) -> None:
    for plan_data in _PLANS:
        result = await session.execute(
            select(BillingPlan).where(BillingPlan.slug == plan_data["slug"])
        )
        existing = result.scalar_one_or_none()
        if existing is not None:
            print(f"  ✓ {plan_data['name']} plan already exists — skipping")
            continue

        plan = BillingPlan(
            name=plan_data["name"],
            slug=plan_data["slug"],
            price=plan_data["price"],
            description=plan_data["description"],
            features=_FEATURES,
            is_free=plan_data["is_free"],
            is_active=True,
            created_at=datetime.now(timezone.utc),
        )
        session.add(plan)
        print(f"  + Created {plan_data['name']} plan (${plan_data['price']:.2f}/mo)")

    await session.commit()
    print("Done.")


async def main() -> None:
    print("Seeding billing plans...")
    engine = create_async_engine(settings.database_url, echo=False)
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with async_session() as session:
        await seed(session)
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
