"""Unit tests for GuardrailLog domain entity and SqlGuardrailLogRepository."""
from __future__ import annotations

import uuid

import pytest
import pytest_asyncio

from app.modules.agents.domain.entities import GuardrailLog
from app.modules.agents.infrastructure.repository import SqlGuardrailLogRepository


# ── Helpers ──────────────────────────────────────────────────────────────────


def _make_log(**overrides) -> GuardrailLog:
    defaults = dict(
        id=uuid.uuid4(),
        tenant_id=uuid.uuid4(),
        agent_id=uuid.uuid4(),
        conversation_id=uuid.uuid4(),
        action="fallback",
        flags=["pii_email"],
        reason="AI reply contains potential PII: email",
        customer_message_preview="Hi, my email is",
    )
    defaults.update(overrides)
    return GuardrailLog(**defaults)


# ── GuardrailLog.make_preview ─────────────────────────────────────────────────


class TestGuardrailLogPreview:
    def test_short_message_returned_unchanged(self):
        assert GuardrailLog.make_preview("Hello") == "Hello"

    def test_long_message_truncated_at_120_chars(self):
        long = "x" * 200
        result = GuardrailLog.make_preview(long)
        assert len(result) == 120

    def test_empty_string_returns_empty(self):
        assert GuardrailLog.make_preview("") == ""

    def test_exactly_120_chars_unchanged(self):
        msg = "a" * 120
        assert GuardrailLog.make_preview(msg) == msg


# ── SqlGuardrailLogRepository ─────────────────────────────────────────────────


@pytest.mark.asyncio
class TestSqlGuardrailLogRepository:
    async def test_save_and_list_for_agent(self, db_session):
        tenant_id = uuid.uuid4()
        agent_id = uuid.uuid4()

        # Seed required tenant row first.
        from app.modules.tenants.infrastructure.models import WorkspaceModel
        from app.modules.iam.infrastructure.models import UserModel
        from app.shared.kernel.security import hash_password

        owner_id = uuid.uuid4()
        db_session.add(UserModel(
            id=owner_id,
            email=f"u-{owner_id}@t.com",
            password_hash=hash_password("P@ss1234"),
            full_name="T",
            email_verified=True,
            is_active=True,
        ))
        db_session.add(WorkspaceModel(
            id=tenant_id,
            name="T",
            slug=f"t-{tenant_id.hex[:8]}",
            owner_user_id=owner_id,
            status="active",
        ))
        await db_session.flush()

        repo = SqlGuardrailLogRepository(db_session)
        log = _make_log(tenant_id=tenant_id, agent_id=agent_id, action="fallback")
        saved = await repo.save(log)

        assert saved.id == log.id
        assert saved.action == "fallback"
        assert saved.tenant_id == tenant_id
        assert saved.flags == ["pii_email"]

        results = await repo.list_for_agent(
            tenant_id=tenant_id, agent_id=agent_id
        )
        assert len(results) == 1
        assert results[0].id == log.id

    async def test_list_filters_by_action(self, db_session):
        tenant_id = uuid.uuid4()
        agent_id = uuid.uuid4()

        from app.modules.tenants.infrastructure.models import WorkspaceModel
        from app.modules.iam.infrastructure.models import UserModel
        from app.shared.kernel.security import hash_password

        owner_id = uuid.uuid4()
        db_session.add(UserModel(
            id=owner_id,
            email=f"u2-{owner_id}@t.com",
            password_hash=hash_password("P@ss1234"),
            full_name="T",
            email_verified=True,
            is_active=True,
        ))
        db_session.add(WorkspaceModel(
            id=tenant_id,
            name="T2",
            slug=f"t2-{tenant_id.hex[:8]}",
            owner_user_id=owner_id,
            status="active",
        ))
        await db_session.flush()

        repo = SqlGuardrailLogRepository(db_session)
        await repo.save(_make_log(tenant_id=tenant_id, agent_id=agent_id, action="fallback"))
        await repo.save(_make_log(tenant_id=tenant_id, agent_id=agent_id, action="handoff"))
        await repo.save(_make_log(tenant_id=tenant_id, agent_id=agent_id, action="send_reply"))

        fallbacks = await repo.list_for_agent(
            tenant_id=tenant_id, agent_id=agent_id, action_filter="fallback"
        )
        assert len(fallbacks) == 1
        assert fallbacks[0].action == "fallback"

    async def test_count_for_agent(self, db_session):
        tenant_id = uuid.uuid4()
        agent_id = uuid.uuid4()

        from app.modules.tenants.infrastructure.models import WorkspaceModel
        from app.modules.iam.infrastructure.models import UserModel
        from app.shared.kernel.security import hash_password

        owner_id = uuid.uuid4()
        db_session.add(UserModel(
            id=owner_id,
            email=f"u3-{owner_id}@t.com",
            password_hash=hash_password("P@ss1234"),
            full_name="T",
            email_verified=True,
            is_active=True,
        ))
        db_session.add(WorkspaceModel(
            id=tenant_id,
            name="T3",
            slug=f"t3-{tenant_id.hex[:8]}",
            owner_user_id=owner_id,
            status="active",
        ))
        await db_session.flush()

        repo = SqlGuardrailLogRepository(db_session)
        for _ in range(5):
            await repo.save(_make_log(tenant_id=tenant_id, agent_id=agent_id))

        count = await repo.count_for_agent(tenant_id=tenant_id, agent_id=agent_id)
        assert count == 5

    async def test_list_for_tenant_returns_all_agents(self, db_session):
        tenant_id = uuid.uuid4()
        agent_a = uuid.uuid4()
        agent_b = uuid.uuid4()

        from app.modules.tenants.infrastructure.models import WorkspaceModel
        from app.modules.iam.infrastructure.models import UserModel
        from app.shared.kernel.security import hash_password

        owner_id = uuid.uuid4()
        db_session.add(UserModel(
            id=owner_id,
            email=f"u4-{owner_id}@t.com",
            password_hash=hash_password("P@ss1234"),
            full_name="T",
            email_verified=True,
            is_active=True,
        ))
        db_session.add(WorkspaceModel(
            id=tenant_id,
            name="T4",
            slug=f"t4-{tenant_id.hex[:8]}",
            owner_user_id=owner_id,
            status="active",
        ))
        await db_session.flush()

        repo = SqlGuardrailLogRepository(db_session)
        await repo.save(_make_log(tenant_id=tenant_id, agent_id=agent_a))
        await repo.save(_make_log(tenant_id=tenant_id, agent_id=agent_b))

        results = await repo.list_for_tenant(tenant_id=tenant_id)
        assert len(results) == 2

    async def test_logs_isolated_by_tenant(self, db_session):
        tenant_a = uuid.uuid4()
        tenant_b = uuid.uuid4()

        from app.modules.tenants.infrastructure.models import WorkspaceModel
        from app.modules.iam.infrastructure.models import UserModel
        from app.shared.kernel.security import hash_password

        for tid, suffix in [(tenant_a, "a"), (tenant_b, "b")]:
            oid = uuid.uuid4()
            db_session.add(UserModel(
                id=oid,
                email=f"u5{suffix}-{oid}@t.com",
                password_hash=hash_password("P@ss1234"),
                full_name="T",
                email_verified=True,
                is_active=True,
            ))
            db_session.add(WorkspaceModel(
                id=tid,
                name=f"T5{suffix}",
                slug=f"t5{suffix}-{tid.hex[:8]}",
                owner_user_id=oid,
                status="active",
            ))
        await db_session.flush()

        repo = SqlGuardrailLogRepository(db_session)
        await repo.save(_make_log(tenant_id=tenant_a, agent_id=uuid.uuid4()))
        await repo.save(_make_log(tenant_id=tenant_a, agent_id=uuid.uuid4()))
        await repo.save(_make_log(tenant_id=tenant_b, agent_id=uuid.uuid4()))

        assert await repo.count_for_tenant(tenant_id=tenant_a) == 2
        assert await repo.count_for_tenant(tenant_id=tenant_b) == 1
