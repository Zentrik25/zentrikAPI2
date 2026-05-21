"""API-level tests for guardrail rules, dry-run, and log endpoints."""
from __future__ import annotations

import uuid
from datetime import timedelta

import pytest

from app.modules.agents.infrastructure.models import AgentModel
from app.modules.agents.infrastructure.repository import SqlGuardrailLogRepository
from app.modules.agents.domain.entities import GuardrailLog


# ── Helpers ───────────────────────────────────────────────────────────────────


def _agent_payload(workspace_id: uuid.UUID, **overrides) -> dict:
    defaults = {
        "workspace_id": str(workspace_id),
        "name": "TestBot",
        "fallback_message": "Sorry, cannot help.",
        "handoff_message": "Connecting you.",
        "escalation_keywords": ["refund", "cancel"],
        "blocked_topics": ["politics"],
        "allowed_topics": ["support"],
    }
    defaults.update(overrides)
    return defaults


# ── GET /agents/{id}/guardrails ───────────────────────────────────────────────


class TestGetGuardrailRules:
    def test_returns_rules_for_agent(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post(
            "/api/v1/agents",
            json=_agent_payload(ws),
            headers=auth_headers,
        )
        assert r.status_code == 201
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.get(
            f"/api/v1/agents/{agent_id}/guardrails",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
        )
        assert r.status_code == 200
        rules = r.json()["data"]["rules"]
        assert rules["blocked_topics"] == ["politics"]
        assert rules["escalation_keywords"] == ["refund", "cancel"]
        assert rules["allowed_topics"] == ["support"]

    def test_requires_auth(self, client, seeded_workspace):
        ws = seeded_workspace["workspace_id"]
        r = client.get(
            f"/api/v1/agents/{uuid.uuid4()}/guardrails",
            params={"workspace_id": str(ws)},
        )
        assert r.status_code == 401

    def test_forbidden_for_non_owner(self, client, seeded_workspace, auth_headers, other_auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.get(
            f"/api/v1/agents/{agent_id}/guardrails",
            params={"workspace_id": str(ws)},
            headers=other_auth_headers,
        )
        assert r.status_code == 403


# ── PUT /agents/{id}/guardrails ───────────────────────────────────────────────


class TestReplaceGuardrailRules:
    def test_replaces_full_ruleset(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.put(
            f"/api/v1/agents/{agent_id}/guardrails",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
            json={
                "blocked_topics": ["violence", "gambling"],
                "allowed_topics": ["billing"],
                "escalation_keywords": ["lawsuit"],
                "fallback_message": "Cannot help.",
                "handoff_message": "Handing off.",
            },
        )
        assert r.status_code == 200
        rules = r.json()["data"]["rules"]
        assert rules["blocked_topics"] == ["violence", "gambling"]
        assert rules["allowed_topics"] == ["billing"]
        assert rules["escalation_keywords"] == ["lawsuit"]
        assert rules["fallback_message"] == "Cannot help."

    def test_deduplicates_topics(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.put(
            f"/api/v1/agents/{agent_id}/guardrails",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
            json={"blocked_topics": ["cats", "Cats", "CATS"], "allowed_topics": [], "escalation_keywords": []},
        )
        assert r.status_code == 200
        assert r.json()["data"]["rules"]["blocked_topics"] == ["cats"]


# ── PATCH /agents/{id}/guardrails/topics ─────────────────────────────────────


class TestPatchTopics:
    def test_adds_blocked_topic(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.patch(
            f"/api/v1/agents/{agent_id}/guardrails/topics",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
            json={"add_blocked": ["gambling"], "remove_blocked": [], "add_allowed": [], "remove_allowed": []},
        )
        assert r.status_code == 200
        blocked = r.json()["data"]["rules"]["blocked_topics"]
        assert "politics" in blocked
        assert "gambling" in blocked

    def test_removes_blocked_topic(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.patch(
            f"/api/v1/agents/{agent_id}/guardrails/topics",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
            json={"add_blocked": [], "remove_blocked": ["politics"], "add_allowed": [], "remove_allowed": []},
        )
        assert r.status_code == 200
        assert "politics" not in r.json()["data"]["rules"]["blocked_topics"]

    def test_remove_is_case_insensitive(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.patch(
            f"/api/v1/agents/{agent_id}/guardrails/topics",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
            json={"add_blocked": [], "remove_blocked": ["POLITICS"], "add_allowed": [], "remove_allowed": []},
        )
        assert r.status_code == 200
        assert "politics" not in r.json()["data"]["rules"]["blocked_topics"]


# ── PATCH /agents/{id}/guardrails/keywords ────────────────────────────────────


class TestPatchKeywords:
    def test_adds_keyword(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.patch(
            f"/api/v1/agents/{agent_id}/guardrails/keywords",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
            json={"add": ["escalate"], "remove": []},
        )
        assert r.status_code == 200
        kws = r.json()["data"]["rules"]["escalation_keywords"]
        assert "escalate" in kws
        assert "refund" in kws

    def test_removes_keyword(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.patch(
            f"/api/v1/agents/{agent_id}/guardrails/keywords",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
            json={"add": [], "remove": ["refund"]},
        )
        assert r.status_code == 200
        assert "refund" not in r.json()["data"]["rules"]["escalation_keywords"]


# ── POST /agents/{id}/guardrails/test ────────────────────────────────────────


class TestGuardrailDryRun:
    def test_clean_reply_passes(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.post(
            f"/api/v1/agents/{agent_id}/guardrails/test",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
            json={
                "customer_message": "When do you close?",
                "ai_reply": "We are open Monday to Friday 9am–5pm.",
            },
        )
        assert r.status_code == 200
        result = r.json()["data"]["result"]
        assert result["checks_passed"] is True
        assert result["action"] == "send_reply"
        assert result["flags"] == []

    def test_pii_in_reply_triggers_fallback(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.post(
            f"/api/v1/agents/{agent_id}/guardrails/test",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
            json={
                "customer_message": "What is my email?",
                "ai_reply": "Your email is user@example.com",
            },
        )
        assert r.status_code == 200
        result = r.json()["data"]["result"]
        assert result["checks_passed"] is False
        assert result["action"] == "fallback"
        assert "pii_email" in result["flags"]

    def test_blocked_topic_in_message_triggers_fallback(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.post(
            f"/api/v1/agents/{agent_id}/guardrails/test",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
            json={
                "customer_message": "What do you think about politics?",
                "ai_reply": "Happy to discuss!",
            },
        )
        assert r.status_code == 200
        result = r.json()["data"]["result"]
        assert result["action"] == "fallback"
        assert "blocked_topic" in result["flags"]

    def test_escalation_keyword_triggers_handoff(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.post(
            f"/api/v1/agents/{agent_id}/guardrails/test",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
            json={
                "customer_message": "I want a refund now!",
                "ai_reply": "I understand your concern.",
            },
        )
        assert r.status_code == 200
        result = r.json()["data"]["result"]
        assert result["action"] == "handoff"
        assert "escalation_keyword" in result["flags"]

    def test_human_request_triggers_handoff_via_escalation_engine(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.post(
            f"/api/v1/agents/{agent_id}/guardrails/test",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
            json={
                "customer_message": "I want to talk to a human agent please",
                "ai_reply": "I can help you with that.",
            },
        )
        assert r.status_code == 200
        result = r.json()["data"]["result"]
        assert result["action"] == "handoff"
        assert "human_request" in result["flags"]

    def test_requires_auth(self, client, seeded_workspace):
        r = client.post(
            f"/api/v1/agents/{uuid.uuid4()}/guardrails/test",
            params={"workspace_id": str(seeded_workspace["workspace_id"])},
            json={"customer_message": "hi", "ai_reply": "hello"},
        )
        assert r.status_code == 401


# ── GET /agents/{id}/guardrails/logs ─────────────────────────────────────────


class TestGuardrailLogEndpoints:
    def test_empty_logs_returns_empty_list(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.get(
            f"/api/v1/agents/{agent_id}/guardrails/logs",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
        )
        assert r.status_code == 200
        data = r.json()["data"]
        assert data["items"] == []
        assert data["total"] == 0

    def test_pagination_params_accepted(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.get(
            f"/api/v1/agents/{agent_id}/guardrails/logs",
            params={"workspace_id": str(ws), "page": 2, "page_size": 5},
            headers=auth_headers,
        )
        assert r.status_code == 200
        data = r.json()["data"]
        assert data["page"] == 2
        assert data["page_size"] == 5

    def test_action_filter_accepted(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.post("/api/v1/agents", json=_agent_payload(ws), headers=auth_headers)
        agent_id = r.json()["data"]["agent"]["id"]

        r = client.get(
            f"/api/v1/agents/{agent_id}/guardrails/logs",
            params={"workspace_id": str(ws), "action": "fallback"},
            headers=auth_headers,
        )
        assert r.status_code == 200

    def test_tenant_wide_logs_endpoint(self, client, seeded_workspace, auth_headers):
        ws = seeded_workspace["workspace_id"]
        r = client.get(
            "/api/v1/agents/guardrails/logs",
            params={"workspace_id": str(ws)},
            headers=auth_headers,
        )
        assert r.status_code == 200
        data = r.json()["data"]
        assert "items" in data
        assert "total" in data

    def test_tenant_wide_logs_forbidden_for_non_owner(
        self, client, seeded_workspace, other_auth_headers
    ):
        ws = seeded_workspace["workspace_id"]
        r = client.get(
            "/api/v1/agents/guardrails/logs",
            params={"workspace_id": str(ws)},
            headers=other_auth_headers,
        )
        assert r.status_code == 403
