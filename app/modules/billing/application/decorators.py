from __future__ import annotations

import uuid

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.billing.infrastructure.paynow_repository import UserSubscriptionRepository
from app.shared.api.deps import get_current_user_id, get_db_session
from app.shared.kernel.exceptions import ForbiddenException


async def require_active_subscription(
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
) -> None:
    """FastAPI dependency that blocks access if the user has no active subscription.

    NOT applied to any endpoint yet — available for future plan-gating.
    Usage:
        @router.get("/premium-feature", dependencies=[Depends(require_active_subscription)])
        async def premium_endpoint(): ...
    """
    repo = UserSubscriptionRepository(db)
    sub = await repo.get_by_user(user_id)
    if sub is None or sub.status != "active":
        raise ForbiddenException("An active subscription is required to access this feature")
