from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.agents.api.schemas import (
    AgentListResponse,
    AgentResponse,
    CreateAgentRequest,
    GuardrailLogListResponse,
    GuardrailLogResponse,
    GuardrailRulesResponse,
    GuardrailTestRequest,
    GuardrailTestResponse,
    PatchKeywordsRequest,
    PatchTopicsRequest,
    UpdateAgentRequest,
    UpdateGuardrailRulesRequest,
)
from app.modules.agents.application.commands.update_agent import UNSET
from app.modules.agents.application.services.agent_app_service import AgentAppService
from app.modules.agents.application.services.escalation_engine import (
    ConversationState,
    EscalationEngine,
)
from app.modules.agents.application.services.guardrail_engine import (
    GuardrailContext,
    GuardrailEngine,
)
from app.modules.agents.domain.policies import (
    KEYWORDS_MAX_COUNT,
    TOPICS_MAX_COUNT,
    normalize_keywords,
    normalize_topics,
)
from app.modules.agents.infrastructure.repository import SqlGuardrailLogRepository
from app.shared.api.deps import get_current_user_id, get_db_session
from app.shared.api.responses import success_response
from app.shared.kernel.exceptions import NotFoundException

router = APIRouter(prefix="/agents", tags=["Agents"])


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_agent(
    body: CreateAgentRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    svc = AgentAppService(db)
    agent = await svc.create_agent(
        workspace_id=body.workspace_id,
        actor_user_id=user_id,
        name=body.name,
        business_name=body.business_name,
        tone=body.tone,
        business_description=body.business_description,
        fallback_message=body.fallback_message,
        handoff_message=body.handoff_message,
        response_style=body.response_style,
        escalation_keywords=body.escalation_keywords,
        allowed_topics=body.allowed_topics,
        blocked_topics=body.blocked_topics,
        business_hours_start=body.business_hours_start,
        business_hours_end=body.business_hours_end,
        business_hours_timezone=body.business_hours_timezone,
        provider=body.provider,
        model=body.model,
        temperature=body.temperature,
        max_tokens=body.max_tokens,
        auto_reply_enabled=body.auto_reply_enabled,
    )
    return success_response(
        message="Agent created",
        data={"agent": AgentResponse.model_validate(agent).model_dump(mode="json")},
    )


@router.get("")
async def list_agents(
    workspace_id: uuid.UUID = Query(...),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    svc = AgentAppService(db)
    agents = await svc.list_agents(
        workspace_id=workspace_id, actor_user_id=user_id
    )
    return success_response(
        message="Agents retrieved",
        data=AgentListResponse(
            items=[AgentResponse.model_validate(a) for a in agents]
        ).model_dump(mode="json"),
    )


@router.get("/{agent_id}")
async def get_agent(
    agent_id: uuid.UUID,
    workspace_id: uuid.UUID = Query(...),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    svc = AgentAppService(db)
    agent = await svc.get_agent(
        workspace_id=workspace_id,
        actor_user_id=user_id,
        agent_id=agent_id,
    )
    return success_response(
        message="Agent retrieved",
        data={"agent": AgentResponse.model_validate(agent).model_dump(mode="json")},
    )


@router.patch("/{agent_id}")
async def update_agent(
    agent_id: uuid.UUID,
    body: UpdateAgentRequest,
    workspace_id: uuid.UUID = Query(...),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    svc = AgentAppService(db)
    fields = body.model_dump(exclude_unset=True)
    agent = await svc.update_agent(
        workspace_id=workspace_id,
        actor_user_id=user_id,
        agent_id=agent_id,
        name=fields.get("name"),
        business_name=fields["business_name"] if "business_name" in fields else UNSET,
        status=fields.get("status"),
        tone=fields["tone"] if "tone" in fields else UNSET,
        business_description=(
            fields["business_description"] if "business_description" in fields else UNSET
        ),
        fallback_message=fields.get("fallback_message"),
        handoff_message=fields.get("handoff_message"),
        response_style=fields.get("response_style"),
        escalation_keywords=fields.get("escalation_keywords"),
        allowed_topics=fields.get("allowed_topics"),
        blocked_topics=fields.get("blocked_topics"),
        business_hours_start=(
            fields["business_hours_start"] if "business_hours_start" in fields else UNSET
        ),
        business_hours_end=(
            fields["business_hours_end"] if "business_hours_end" in fields else UNSET
        ),
        business_hours_timezone=fields.get("business_hours_timezone"),
        provider=fields.get("provider"),
        model=fields.get("model"),
        temperature=fields.get("temperature"),
        max_tokens=fields.get("max_tokens"),
        auto_reply_enabled=fields.get("auto_reply_enabled"),
    )
    return success_response(
        message="Agent updated",
        data={"agent": AgentResponse.model_validate(agent).model_dump(mode="json")},
    )


@router.delete("/{agent_id}", status_code=status.HTTP_200_OK)
async def delete_agent(
    agent_id: uuid.UUID,
    workspace_id: uuid.UUID = Query(...),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    svc = AgentAppService(db)
    agent = await svc.delete_agent(
        workspace_id=workspace_id,
        actor_user_id=user_id,
        agent_id=agent_id,
    )
    return success_response(
        message="Agent deleted",
        data={"agent": AgentResponse.model_validate(agent).model_dump(mode="json")},
    )


# ── Guardrail rules sub-resource ─────────────────────────────────────────


@router.get("/{agent_id}/guardrails")
async def get_guardrail_rules(
    agent_id: uuid.UUID,
    workspace_id: uuid.UUID = Query(...),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    svc = AgentAppService(db)
    agent = await svc.get_agent(
        workspace_id=workspace_id, actor_user_id=user_id, agent_id=agent_id
    )
    return success_response(
        message="Guardrail rules retrieved",
        data={"rules": GuardrailRulesResponse.model_validate(agent).model_dump(mode="json")},
    )


@router.put("/{agent_id}/guardrails")
async def replace_guardrail_rules(
    agent_id: uuid.UUID,
    body: UpdateGuardrailRulesRequest,
    workspace_id: uuid.UUID = Query(...),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    """Replace the complete guardrail ruleset for an agent."""
    svc = AgentAppService(db)
    fields: dict = {
        "blocked_topics": normalize_topics(body.blocked_topics),
        "allowed_topics": normalize_topics(body.allowed_topics),
        "escalation_keywords": normalize_keywords(body.escalation_keywords),
    }
    if body.fallback_message is not None:
        fields["fallback_message"] = body.fallback_message
    if body.handoff_message is not None:
        fields["handoff_message"] = body.handoff_message

    agent = await svc.update_agent(
        workspace_id=workspace_id,
        actor_user_id=user_id,
        agent_id=agent_id,
        blocked_topics=fields["blocked_topics"],
        allowed_topics=fields["allowed_topics"],
        escalation_keywords=fields["escalation_keywords"],
        fallback_message=fields.get("fallback_message"),
        handoff_message=fields.get("handoff_message"),
    )
    return success_response(
        message="Guardrail rules updated",
        data={"rules": GuardrailRulesResponse.model_validate(agent).model_dump(mode="json")},
    )


@router.patch("/{agent_id}/guardrails/topics")
async def patch_topics(
    agent_id: uuid.UUID,
    body: PatchTopicsRequest,
    workspace_id: uuid.UUID = Query(...),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    """Add or remove blocked/allowed topics without replacing the full list."""
    svc = AgentAppService(db)
    agent = await svc.get_agent(
        workspace_id=workspace_id, actor_user_id=user_id, agent_id=agent_id
    )

    remove_blocked_lower = {t.lower() for t in body.remove_blocked}
    remove_allowed_lower = {t.lower() for t in body.remove_allowed}

    new_blocked = normalize_topics(
        [t for t in agent.blocked_topics if t.lower() not in remove_blocked_lower]
        + body.add_blocked
    )
    new_allowed = normalize_topics(
        [t for t in agent.allowed_topics if t.lower() not in remove_allowed_lower]
        + body.add_allowed
    )

    agent = await svc.update_agent(
        workspace_id=workspace_id,
        actor_user_id=user_id,
        agent_id=agent_id,
        blocked_topics=new_blocked,
        allowed_topics=new_allowed,
    )
    return success_response(
        message="Topics updated",
        data={"rules": GuardrailRulesResponse.model_validate(agent).model_dump(mode="json")},
    )


@router.patch("/{agent_id}/guardrails/keywords")
async def patch_keywords(
    agent_id: uuid.UUID,
    body: PatchKeywordsRequest,
    workspace_id: uuid.UUID = Query(...),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    """Add or remove escalation keywords without replacing the full list."""
    svc = AgentAppService(db)
    agent = await svc.get_agent(
        workspace_id=workspace_id, actor_user_id=user_id, agent_id=agent_id
    )

    remove_lower = {kw.lower() for kw in body.remove}
    new_keywords = normalize_keywords(
        [kw for kw in agent.escalation_keywords if kw.lower() not in remove_lower]
        + body.add
    )

    agent = await svc.update_agent(
        workspace_id=workspace_id,
        actor_user_id=user_id,
        agent_id=agent_id,
        escalation_keywords=new_keywords,
    )
    return success_response(
        message="Escalation keywords updated",
        data={"rules": GuardrailRulesResponse.model_validate(agent).model_dump(mode="json")},
    )


# ── Guardrail dry-run test ────────────────────────────────────────────────


@router.post("/{agent_id}/guardrails/test")
async def test_guardrails(
    agent_id: uuid.UUID,
    body: GuardrailTestRequest,
    workspace_id: uuid.UUID = Query(...),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    """Dry-run guardrail check. No LLM call, no DB writes, no outbound send."""
    svc = AgentAppService(db)
    agent = await svc.get_agent(
        workspace_id=workspace_id, actor_user_id=user_id, agent_id=agent_id
    )

    ctx = GuardrailContext(
        agent=agent,
        customer_message=body.customer_message,
        ai_reply=body.ai_reply,
        knowledge_entries=[],
    )
    engine = GuardrailEngine()
    guard_result = await engine.check(ctx)

    esc_engine = EscalationEngine(state=ConversationState())
    final = esc_engine.evaluate(
        customer_message=body.customer_message,
        guardrail_result=guard_result,
        agent_fallback_message=agent.fallback_message,
        agent_handoff_message=agent.handoff_message,
    )

    return success_response(
        message="Guardrail test complete",
        data={
            "result": GuardrailTestResponse(
                action=final.action.value,
                flags=final.flags,
                reason=final.reason,
                checks_passed=final.allowed,
            ).model_dump()
        },
    )


# ── Guardrail log read API ────────────────────────────────────────────────


@router.get("/{agent_id}/guardrails/logs")
async def list_guardrail_logs_for_agent(
    agent_id: uuid.UUID,
    workspace_id: uuid.UUID = Query(...),
    action: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    svc = AgentAppService(db)
    # Ownership check via get_agent.
    await svc.get_agent(
        workspace_id=workspace_id, actor_user_id=user_id, agent_id=agent_id
    )

    repo = SqlGuardrailLogRepository(db)
    offset = (page - 1) * page_size
    logs = await repo.list_for_agent(
        tenant_id=workspace_id,
        agent_id=agent_id,
        action_filter=action,
        limit=page_size,
        offset=offset,
    )
    total = await repo.count_for_agent(
        tenant_id=workspace_id,
        agent_id=agent_id,
        action_filter=action,
    )

    items = [
        GuardrailLogResponse(
            id=log.id,
            agent_id=log.agent_id,
            conversation_id=log.conversation_id,
            action=log.action,
            flags=log.flags,
            reason=log.reason,
            customer_message_preview=log.customer_message_preview,
            created_at=log.created_at,
        )
        for log in logs
    ]
    return success_response(
        message="Guardrail logs retrieved",
        data=GuardrailLogListResponse(
            items=items, total=total, page=page, page_size=page_size
        ).model_dump(mode="json"),
    )


@router.get("/guardrails/logs")
async def list_guardrail_logs_tenant_wide(
    workspace_id: uuid.UUID = Query(...),
    action: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db_session),
):
    """Tenant-wide guardrail log view across all agents."""
    from app.modules.agents.infrastructure.workspace_lookup import SqlWorkspaceLookup
    from app.shared.kernel.exceptions import ForbiddenException

    workspaces = SqlWorkspaceLookup(db)
    ws = await workspaces.find(workspace_id)
    if ws is None:
        raise NotFoundException("Workspace not found")
    if ws.owner_user_id != user_id:
        raise ForbiddenException("Only the workspace owner can view guardrail logs")

    repo = SqlGuardrailLogRepository(db)
    offset = (page - 1) * page_size
    logs = await repo.list_for_tenant(
        tenant_id=workspace_id,
        action_filter=action,
        limit=page_size,
        offset=offset,
    )
    total = await repo.count_for_tenant(
        tenant_id=workspace_id,
        action_filter=action,
    )

    items = [
        GuardrailLogResponse(
            id=log.id,
            agent_id=log.agent_id,
            conversation_id=log.conversation_id,
            action=log.action,
            flags=log.flags,
            reason=log.reason,
            customer_message_preview=log.customer_message_preview,
            created_at=log.created_at,
        )
        for log in logs
    ]
    return success_response(
        message="Guardrail logs retrieved",
        data=GuardrailLogListResponse(
            items=items, total=total, page=page, page_size=page_size
        ).model_dump(mode="json"),
    )
