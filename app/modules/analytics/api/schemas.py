from __future__ import annotations

from pydantic import BaseModel, ConfigDict


class DailyMessageVolume(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    date: str
    inbound: int
    outbound: int


class ConversationStats(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    open: int
    bot_active: int
    needs_human: int
    closed: int
    total: int


class AgentStats(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    agent_id: str
    name: str
    conversations: int
    avg_response_ms: int | None


class SummaryTotals(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    total_messages: int
    total_conversations: int
    active_contacts: int
    avg_response_ms: int | None
    resolution_rate: float | None


class AnalyticsDashboardResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    summary: SummaryTotals
    conversation_stats: ConversationStats
    message_volume: list[DailyMessageVolume]
    top_agents: list[AgentStats]
    period_days: int
