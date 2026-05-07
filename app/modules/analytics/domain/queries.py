"""Read-only aggregate queries for the analytics dashboard.

All queries use SQLAlchemy expression language via ad-hoc table references
(sqlalchemy.sql.table / column) to avoid importing ORM models from other
modules across bounded-context boundaries.

All queries accept tenant_id as the first argument and filter by it so
cross-tenant data leaks are impossible.
"""
from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy import String, Uuid, case, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql import column, table

# ---------------------------------------------------------------------------
# Ad-hoc table references — no ORM model imports from other modules
# ---------------------------------------------------------------------------

_conversations = table(
    "conversations",
    column("id", Uuid),
    column("tenant_id", Uuid),
    column("status", String),
    column("customer_phone", String),
    column("created_at"),
    column("last_message_at"),
)

_inbox_messages = table(
    "inbox_messages",
    column("id", Uuid),
    column("tenant_id", Uuid),
    column("direction", String),
    column("created_at"),
)

_agents = table(
    "agents",
    column("id", Uuid),
    column("tenant_id", Uuid),
    column("name", String),
)


def _cutoff(days: int) -> datetime:
    return datetime.now(tz=timezone.utc) - timedelta(days=days)


def _to_date_str(val: object) -> str:
    if hasattr(val, "strftime"):
        return val.strftime("%Y-%m-%d")  # type: ignore[union-attr]
    return str(val)[:10]


async def get_message_volume(
    session: AsyncSession,
    tenant_id: uuid.UUID,
    days: int = 30,
) -> list[dict]:
    """Returns daily message counts for the last `days` days.

    Groups by date(created_at) and direction (inbound/outbound) using
    conditional aggregation so the result is one row per day.
    """
    cutoff = _cutoff(days)
    day = func.date_trunc("day", _inbox_messages.c.created_at).label("day")
    stmt = (
        select(
            day,
            func.count(
                case((_inbox_messages.c.direction == "inbound", 1))
            ).label("inbound"),
            func.count(
                case((_inbox_messages.c.direction == "outbound", 1))
            ).label("outbound"),
        )
        .where(
            _inbox_messages.c.tenant_id == tenant_id,
            _inbox_messages.c.created_at >= cutoff,
        )
        .group_by(day)
        .order_by(day)
    )
    result = await session.execute(stmt)
    return [
        {
            "date": _to_date_str(row.day),
            "inbound": row.inbound,
            "outbound": row.outbound,
        }
        for row in result
    ]


async def get_conversation_stats(
    session: AsyncSession,
    tenant_id: uuid.UUID,
) -> dict:
    """Returns counts grouped by conversation status."""
    stmt = (
        select(
            _conversations.c.status,
            func.count(_conversations.c.id).label("cnt"),
        )
        .where(_conversations.c.tenant_id == tenant_id)
        .group_by(_conversations.c.status)
    )
    result = await session.execute(stmt)
    counts: dict[str, int] = {row.status: row.cnt for row in result}
    total = sum(counts.values())
    return {
        "open": counts.get("open", 0),
        "bot_active": counts.get("bot_active", 0),
        "needs_human": counts.get("needs_human", 0),
        "closed": counts.get("closed", 0),
        "total": total,
    }


async def get_top_agents(
    session: AsyncSession,
    tenant_id: uuid.UUID,
    limit: int = 5,
) -> list[dict]:
    """Returns agents with their conversation count and avg response time.

    NOTE: There is no FK from conversations → agents in the current schema
    (ConversationModel has no agent_id column). conversation count and
    avg_response_ms are returned as 0 / None until that FK is added.
    """
    stmt = (
        select(
            _agents.c.id,
            _agents.c.name,
        )
        .where(_agents.c.tenant_id == tenant_id)
        .limit(limit)
    )
    result = await session.execute(stmt)
    return [
        {
            "agent_id": str(row.id),
            "name": row.name,
            "conversations": 0,
            "avg_response_ms": None,
        }
        for row in result
    ]


async def get_summary_totals(
    session: AsyncSession,
    tenant_id: uuid.UUID,
    days: int = 30,
) -> dict:
    """Returns scalar KPIs for the reporting period."""
    cutoff = _cutoff(days)

    total_messages_stmt = select(func.count(_inbox_messages.c.id)).where(
        _inbox_messages.c.tenant_id == tenant_id,
        _inbox_messages.c.created_at >= cutoff,
    )

    total_convs_stmt = select(func.count(_conversations.c.id)).where(
        _conversations.c.tenant_id == tenant_id,
    )

    # Active contacts: distinct phone numbers with activity in the period
    active_contacts_stmt = select(
        func.count(func.distinct(_conversations.c.customer_phone))
    ).where(
        _conversations.c.tenant_id == tenant_id,
        _conversations.c.last_message_at >= cutoff,
    )

    closed_convs_stmt = select(func.count(_conversations.c.id)).where(
        _conversations.c.tenant_id == tenant_id,
        _conversations.c.status == "closed",
    )

    total_messages = (await session.execute(total_messages_stmt)).scalar() or 0
    total_conversations = (await session.execute(total_convs_stmt)).scalar() or 0
    active_contacts = (await session.execute(active_contacts_stmt)).scalar() or 0
    closed_count = (await session.execute(closed_convs_stmt)).scalar() or 0

    resolution_rate = (
        closed_count / total_conversations if total_conversations > 0 else None
    )

    return {
        "total_messages": total_messages,
        "total_conversations": total_conversations,
        "active_contacts": active_contacts,
        # No response_time column on inbox_messages yet — returning None
        "avg_response_ms": None,
        "resolution_rate": resolution_rate,
    }
