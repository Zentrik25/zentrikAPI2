"""Integration tests for AutoReplyPipeline — guardrail log persistence."""
from __future__ import annotations

import uuid
from datetime import time
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.modules.agents.application.services.reply_pipeline import (
    AutoReplyPipeline,
    PipelineResult,
)
from app.modules.agents.domain.entities import Agent, AgentStatus, LLMProvider, ResponseStyle
from app.modules.agents.infrastructure.repository import SqlGuardrailLogRepository
from app.modules.channels.whatsapp.domain.entities import WhatsAppConfigStatus
from app.modules.inbox.domain.entities import (
    ConversationChannel,
    ConversationStatus,
)


# ── Helpers ───────────────────────────────────────────────────────────────────


def _make_agent(tenant_id: uuid.UUID, **overrides) -> Agent:
    defaults = dict(
        id=uuid.uuid4(),
        tenant_id=tenant_id,
        name="TestBot",
        status=AgentStatus.ACTIVE,
        is_default=True,
        fallback_message="Sorry, cannot help.",
        handoff_message="Connecting you.",
        response_style=ResponseStyle.FRIENDLY,
        escalation_keywords=[],
        allowed_topics=[],
        blocked_topics=[],
        business_hours_start=None,
        business_hours_end=None,
        business_hours_timezone="UTC",
        provider=LLMProvider.OPENAI,
        model="gpt-4o-mini",
        temperature=0.3,
        max_tokens=512,
        auto_reply_enabled=True,
    )
    defaults.update(overrides)
    return Agent(**defaults)


def _make_conversation(tenant_id: uuid.UUID, customer_phone: str):
    from app.modules.inbox.domain.entities import Conversation, MessageDirection
    return Conversation(
        id=uuid.uuid4(),
        tenant_id=tenant_id,
        channel=ConversationChannel.WHATSAPP,
        customer_phone=customer_phone,
        business_phone="+1234567890",
        status=ConversationStatus.BOT_ACTIVE,
        bot_paused=False,
        last_message_at=None,
        last_message_preview=None,
        last_message_direction=None,
    )


# ── Pipeline guardrail log integration ───────────────────────────────────────


@pytest.mark.asyncio
class TestPipelineGuardrailLog:
    async def _make_pipeline(self, session, tenant_id, customer_phone, ai_reply_text=None):
        """Build a pipeline with all dependencies mocked except the real session."""
        from app.modules.agents.infrastructure.repository import SqlAgentRepository
        from app.modules.knowledge.infrastructure.repository import SqlKnowledgeRepository
        from app.modules.inbox.infrastructure.repository import (
            SqlConversationRepository,
            SqlMessageRepository,
        )
        from app.modules.agents.application.services.memory_builder import ConversationMemory, CustomerSnapshot

        agent = _make_agent(tenant_id)
        conv = _make_conversation(tenant_id, customer_phone)

        agent_repo = AsyncMock(spec=SqlAgentRepository)
        agent_repo.find_default_for_tenant.return_value = agent

        knowledge_repo = AsyncMock(spec=SqlKnowledgeRepository)
        knowledge_repo.get_relevant.return_value = []

        conv_repo = AsyncMock(spec=SqlConversationRepository)
        conv_repo.find_by_customer.return_value = conv
        conv_repo.update_last_message.return_value = None
        conv_repo.update_status.return_value = None
        conv_repo.set_bot_paused.return_value = None

        msg_repo = AsyncMock(spec=SqlMessageRepository)
        msg_repo.save_idempotent.return_value = None

        memory_mock = MagicMock()
        memory_mock.build = AsyncMock(return_value=ConversationMemory(
            summary=None,
            recent_messages=[],
            customer=CustomerSnapshot(phone=customer_phone),
            total_messages=0,
        ))

        prompt_mock = MagicMock()
        from app.modules.agents.application.services.prompt_builder import AssembledPrompt
        prompt_mock.build = AsyncMock(return_value=AssembledPrompt(
            system="You are a helpful bot.",
            messages=[{"role": "user", "content": "Hello"}],
            token_estimate=50,
        ))

        llm_mock = None
        if ai_reply_text is not None:
            from app.shared.clients.llm_client import LLMResponse, TokenUsage
            llm_client = AsyncMock()
            llm_client.complete.return_value = LLMResponse(
                text=ai_reply_text,
                usage=TokenUsage(prompt_tokens=10, completion_tokens=5, total_tokens=15),
                model="gpt-4o-mini",
                provider="openai",
            )
            llm_mock = llm_client

        pipeline = AutoReplyPipeline(session, llm_client=llm_mock, send_outbound=None)
        pipeline._agents = agent_repo
        pipeline._knowledge = knowledge_repo
        pipeline._conversations = conv_repo
        pipeline._messages = msg_repo
        pipeline._prompt_builder = prompt_mock
        from app.modules.agents.application.services.memory_builder import MemoryBuilder
        pipeline._memory_builder = memory_mock

        return pipeline, agent, conv

    async def test_guardrail_log_written_on_successful_reply(self, db_session, seeded_workspace):
        tenant_id = seeded_workspace["workspace_id"]
        customer_phone = "+263771234567"

        pipeline, agent, conv = await self._make_pipeline(
            db_session, tenant_id, customer_phone, ai_reply_text="We are open 9am–5pm."
        )

        result = await pipeline.run(
            tenant_id=tenant_id,
            customer_phone=customer_phone,
            business_phone="+1234567890",
            inbound_text="When do you close?",
        )

        await db_session.flush()

        log_repo = SqlGuardrailLogRepository(db_session)
        logs = await log_repo.list_for_agent(
            tenant_id=tenant_id, agent_id=agent.id
        )
        assert len(logs) == 1
        assert logs[0].action == "send_reply"
        assert logs[0].agent_id == agent.id
        assert logs[0].conversation_id == conv.id
        assert logs[0].customer_message_preview == "When do you close?"

    async def test_guardrail_log_written_on_fallback(self, db_session, seeded_workspace):
        tenant_id = seeded_workspace["workspace_id"]
        customer_phone = "+263771234568"

        pipeline, agent, _conv = await self._make_pipeline(
            db_session, tenant_id, customer_phone, ai_reply_text=None
        )

        await pipeline.run(
            tenant_id=tenant_id,
            customer_phone=customer_phone,
            business_phone="+1234567890",
            inbound_text="Tell me something.",
        )

        await db_session.flush()

        log_repo = SqlGuardrailLogRepository(db_session)
        logs = await log_repo.list_for_agent(
            tenant_id=tenant_id, agent_id=agent.id
        )
        assert len(logs) == 1
        assert logs[0].action == "fallback"

    async def test_pipeline_continues_if_log_write_fails(self, db_session, seeded_workspace):
        """Log failure must never crash the pipeline."""
        tenant_id = seeded_workspace["workspace_id"]
        customer_phone = "+263771234569"

        pipeline, agent, _conv = await self._make_pipeline(
            db_session, tenant_id, customer_phone, ai_reply_text="All good."
        )

        failing_repo = AsyncMock(spec=SqlGuardrailLogRepository)
        failing_repo.save.side_effect = Exception("DB write failed")
        pipeline._guardrail_logs = failing_repo

        result = await pipeline.run(
            tenant_id=tenant_id,
            customer_phone=customer_phone,
            business_phone="+1234567890",
            inbound_text="Hello there",
        )

        assert result.action in ("sent_reply", "fallback", "handoff", "skipped")
