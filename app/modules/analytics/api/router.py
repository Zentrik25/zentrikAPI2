from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.analytics.api.schemas import AnalyticsDashboardResponse
from app.modules.analytics.application.dashboard_service import AnalyticsDashboardService
from app.shared.api.deps import get_current_user_id, get_db_session
from app.shared.api.responses import success_response

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/dashboard")
async def get_dashboard(
    workspace_id: uuid.UUID = Query(...),
    days: int = Query(default=30, ge=7, le=90),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    svc = AnalyticsDashboardService(db)
    result = await svc.get_dashboard(
        workspace_id=workspace_id,
        actor_user_id=user_id,
        days=days,
    )
    payload = AnalyticsDashboardResponse.model_validate(result)
    return success_response(
        message="Dashboard data retrieved",
        data=payload.model_dump(mode="json"),
    )
