from __future__ import annotations

import uuid
from datetime import time

from sqlalchemy import JSON, Boolean, DateTime, Float, Integer, String, Text, UniqueConstraint, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from app.modules.agents.domain.entities import AgentStatus, LLMProvider, ResponseStyle
from app.shared.db.base import Base, TenantMixin, TimestampMixin, _utcnow


class AgentModel(Base, TimestampMixin, TenantMixin):
    """ORM for the AI agent configuration owned by a workspace.

    For v1 only ONE default agent is allowed per workspace; this is enforced
    by the unique constraint on `tenant_id`. Drop this constraint when
    multi-agent support lands and replace with a partial unique index on
    `(tenant_id) WHERE is_default = TRUE`.
    """

    __tablename__ = "agents"

    __table_args__ = (
        UniqueConstraint("tenant_id", name="uq_agents_tenant_id"),
    )

    name: Mapped[str] = mapped_column(String(100), nullable=False)
    business_name: Mapped[str | None] = mapped_column(String(200), nullable=True)
    status: Mapped[str] = mapped_column(
        String(32),
        default=AgentStatus.ACTIVE.value,
        nullable=False,
        index=True,
    )
    is_default: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )

    tone: Mapped[str | None] = mapped_column(String(64), nullable=True)
    business_description: Mapped[str | None] = mapped_column(Text, nullable=True)
    fallback_message: Mapped[str] = mapped_column(String(1000), nullable=False)
    handoff_message: Mapped[str] = mapped_column(String(1000), nullable=False)
    response_style: Mapped[str] = mapped_column(
        String(32),
        default=ResponseStyle.FRIENDLY.value,
        nullable=False,
    )

    escalation_keywords: Mapped[list[str]] = mapped_column(
        JSON, default=list, nullable=False
    )
    allowed_topics: Mapped[list[str]] = mapped_column(
        JSON, default=list, nullable=False
    )
    blocked_topics: Mapped[list[str]] = mapped_column(
        JSON, default=list, nullable=False
    )

    business_hours_start: Mapped[time | None] = mapped_column(nullable=True)
    business_hours_end: Mapped[time | None] = mapped_column(nullable=True)
    business_hours_timezone: Mapped[str] = mapped_column(
        String(64), default="UTC", nullable=False
    )

    provider: Mapped[str] = mapped_column(
        String(32), default=LLMProvider.OPENAI.value, nullable=False
    )
    model: Mapped[str] = mapped_column(
        String(64), default="gpt-4o-mini", nullable=False
    )
    temperature: Mapped[float] = mapped_column(Float, default=0.3, nullable=False)
    max_tokens: Mapped[int] = mapped_column(Integer, default=1024, nullable=False)

    auto_reply_enabled: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )


class GuardrailLogModel(Base, TenantMixin):
    """Immutable audit record written after every guardrail evaluation.

    No updated_at — rows are never modified after insert.
    agent_id and conversation_id are stored as plain UUIDs (no FK) so that
    logs survive agent/conversation deletion.
    """

    __tablename__ = "guardrail_logs"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    created_at: Mapped[object] = mapped_column(
        DateTime(timezone=True), default=_utcnow, nullable=False, index=True
    )

    agent_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, nullable=True, index=True)
    conversation_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, nullable=True, index=True)
    inbound_wamid: Mapped[str | None] = mapped_column(String(256), nullable=True)

    action: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    flags: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    reason: Mapped[str | None] = mapped_column(String(500), nullable=True)
    customer_message_preview: Mapped[str | None] = mapped_column(String(200), nullable=True)
