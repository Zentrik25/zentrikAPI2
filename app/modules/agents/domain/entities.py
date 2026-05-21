from __future__ import annotations

import uuid
from dataclasses import dataclass, field
from datetime import datetime, time
from enum import StrEnum

_PREVIEW_MAX = 120


class LLMProvider(StrEnum):
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    DEEPSEEK = "deepseek"


class AgentStatus(StrEnum):
    """Lifecycle state of an AI agent.

    ACTIVE   — enabled. May auto-reply when `auto_reply_enabled=True`.
    DISABLED — turned off. Will not auto-reply regardless of other toggles.
    """

    ACTIVE = "active"
    DISABLED = "disabled"


class ResponseStyle(StrEnum):
    FRIENDLY = "friendly"
    PROFESSIONAL = "professional"
    CASUAL = "casual"
    FORMAL = "formal"
    CONCISE = "concise"


@dataclass
class Agent:
    id: uuid.UUID
    tenant_id: uuid.UUID
    name: str
    status: AgentStatus = AgentStatus.ACTIVE
    is_default: bool = True

    business_name: str | None = None
    tone: str | None = None
    business_description: str | None = None
    fallback_message: str = (
        "Sorry, I can't help with that right now. A human will follow up shortly."
    )
    handoff_message: str = (
        "Connecting you with a human teammate. Please hold on."
    )
    response_style: ResponseStyle = ResponseStyle.FRIENDLY

    escalation_keywords: list[str] = field(default_factory=list)
    allowed_topics: list[str] = field(default_factory=list)
    blocked_topics: list[str] = field(default_factory=list)

    business_hours_start: time | None = None
    business_hours_end: time | None = None
    business_hours_timezone: str = "UTC"

    provider: LLMProvider = LLMProvider.OPENAI
    model: str = "gpt-4o-mini"
    temperature: float = 0.3
    max_tokens: int = 1024

    auto_reply_enabled: bool = True

    created_at: datetime | None = None
    updated_at: datetime | None = None

    def is_active(self) -> bool:
        return self.status is AgentStatus.ACTIVE

    def enable(self) -> None:
        self.status = AgentStatus.ACTIVE

    def disable(self) -> None:
        self.status = AgentStatus.DISABLED


@dataclass
class GuardrailLog:
    """Immutable audit record of a single guardrail evaluation."""

    id: uuid.UUID
    tenant_id: uuid.UUID
    action: str
    flags: list[str] = field(default_factory=list)
    reason: str | None = None
    agent_id: uuid.UUID | None = None
    conversation_id: uuid.UUID | None = None
    inbound_wamid: str | None = None
    customer_message_preview: str | None = None
    created_at: datetime | None = None

    @staticmethod
    def make_preview(text: str) -> str:
        """Return a safe, length-capped preview of a customer message."""
        return text[:_PREVIEW_MAX] if text else ""
