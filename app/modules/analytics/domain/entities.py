from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class DailyMessageVolume:
    date: str
    inbound: int
    outbound: int


@dataclass
class ConversationStats:
    open: int
    bot_active: int
    needs_human: int
    closed: int
    total: int


@dataclass
class AgentStats:
    agent_id: str
    name: str
    conversations: int
    avg_response_ms: int | None = None


@dataclass
class SummaryTotals:
    total_messages: int
    total_conversations: int
    active_contacts: int
    avg_response_ms: int | None
    resolution_rate: float | None


@dataclass
class AnalyticsDashboard:
    summary: SummaryTotals
    conversation_stats: ConversationStats
    message_volume: list[DailyMessageVolume] = field(default_factory=list)
    top_agents: list[AgentStats] = field(default_factory=list)
    period_days: int = 30
