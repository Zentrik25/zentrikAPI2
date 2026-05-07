from __future__ import annotations

import asyncio
import uuid

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.analytics.domain.entities import (
    AgentStats,
    AnalyticsDashboard,
    ConversationStats,
    DailyMessageVolume,
    SummaryTotals,
)
from app.modules.analytics.domain.queries import (
    get_conversation_stats,
    get_message_volume,
    get_summary_totals,
    get_top_agents,
)
from app.modules.analytics.infrastructure.workspace_lookup import SqlWorkspaceLookup
from app.shared.kernel.exceptions import ForbiddenException, NotFoundException


class AnalyticsDashboardService:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_dashboard(
        self,
        *,
        workspace_id: uuid.UUID,
        actor_user_id: uuid.UUID,
        days: int = 30,
    ) -> AnalyticsDashboard:
        ws = await SqlWorkspaceLookup(self._session).find(workspace_id)
        if ws is None:
            raise NotFoundException("Workspace not found")
        if ws.owner_user_id != actor_user_id:
            raise ForbiddenException("You do not have access to this workspace")

        summary_raw, conv_stats_raw, msg_volume_raw, top_agents_raw = (
            await asyncio.gather(
                get_summary_totals(self._session, workspace_id, days),
                get_conversation_stats(self._session, workspace_id),
                get_message_volume(self._session, workspace_id, days),
                get_top_agents(self._session, workspace_id),
            )
        )

        return AnalyticsDashboard(
            summary=SummaryTotals(**summary_raw),
            conversation_stats=ConversationStats(**conv_stats_raw),
            message_volume=[DailyMessageVolume(**d) for d in msg_volume_raw],
            top_agents=[AgentStats(**a) for a in top_agents_raw],
            period_days=days,
        )
