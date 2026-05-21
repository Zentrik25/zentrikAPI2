from __future__ import annotations

import re
from dataclasses import dataclass, field

from app.modules.agents.application.services.escalation_engine import GuardrailResult
from app.modules.agents.domain.entities import Agent
from app.modules.knowledge.domain.entities import KnowledgeEntry


# ── High-risk PII patterns ───────────────────────────────────────────

_CREDIT_CARD = re.compile(r"\b(?:\d[ -]*?){13,19}\b")
_SSN = re.compile(r"\b\d{3}[ -]?\d{2}[ -]?\d{4}\b")

# NOTE:
# Email detection is intentionally not blocked by default.
# Business assistants often need to share business emails or repeat
# customer-provided emails. Blocking all emails causes constant false fallbacks.


# ── Price / policy patterns ──────────────────────────────────────────

_PRICE_TOKEN_RE = re.compile(
    r"""
    (?:
        [\$€£]\s*\d+(?:[\d,]*)(?:\.\d{1,2})?
        |
        \d+(?:[\d,]*)(?:\.\d{1,2})?\s*
        (?:usd|eur|gbp|dollars?|euros?|pounds?)
    )
    """,
    re.IGNORECASE | re.VERBOSE,
)

_POLICY_PATTERNS = [
    re.compile(p, re.IGNORECASE)
    for p in [
        r"\brefund\s+(within|in|after)\s+\d+\s+(days?|hours?|weeks?|months?)\b",
        r"\breturn\s+(within|in|after)\s+\d+\s+(days?|hours?|weeks?|months?)\b",
        r"\bexchange\s+(within|in|after)\s+\d+\s+(days?|hours?|weeks?|months?)\b",
        r"\bmoney[ -]?back guarantee\b",
        r"\bsatisfaction guarantee\b",
        r"\bwarranty\s+(covers|includes|lasts)\b",
    ]
]


# ── Forbidden advice patterns ────────────────────────────────────────
# These are intentionally narrow.
# The guardrail should block direct advice, not safe refusals or general wording.

_MEDICAL_ADVICE_PATTERNS = [
    re.compile(p, re.IGNORECASE)
    for p in [
        r"\btake\s+\d+\s*(mg|ml|tablets?|pills?|capsules?)\b",
        r"\buse\s+\d+\s*(mg|ml|tablets?|pills?|capsules?)\b",
        r"\b(start|stop|increase|decrease)\s+(taking|using)\s+[\w\s-]+",
        r"\bdiagnos(e|is|ed|ing)\s+(you|your|this|that)\b",
        r"\bthis\s+is\s+(cancer|diabetes|malaria|flu|covid|infection)\b",
        r"\byou\s+have\s+(cancer|diabetes|malaria|flu|covid|infection)\b",
    ]
]

_LEGAL_ADVICE_PATTERNS = [
    re.compile(p, re.IGNORECASE)
    for p in [
        r"\byou\s+(should|must|need to)\s+sue\b",
        r"\byou\s+(should|must|need to)\s+file\s+(a\s+)?lawsuit\b",
        r"\byou\s+are\s+legally\s+(required|entitled|obligated)\b",
        r"\bthis\s+(is|was)\s+(illegal|unlawful)\b",
        r"\byour\s+legal\s+(rights?|position|standing)\s+(are|is)\b",
    ]
]

_FINANCIAL_ADVICE_PATTERNS = [
    re.compile(p, re.IGNORECASE)
    for p in [
        r"\byou\s+(should|must|need to)\s+invest\s+in\b",
        r"\bbuy\s+(bitcoin|ethereum|crypto|stocks?|shares?)\b",
        r"\bsell\s+(bitcoin|ethereum|crypto|stocks?|shares?)\b",
        r"\bthis\s+stock\s+will\s+(go up|rise|increase|moon)\b",
        r"\bguaranteed\s+(profit|return|investment)\b",
        r"\byou\s+(should|must|need to)\s+refinance\b",
    ]
]


@dataclass
class GuardrailContext:
    """All inputs needed for a guardrail check."""

    agent: Agent
    customer_message: str
    ai_reply: str
    knowledge_entries: list[KnowledgeEntry] = field(default_factory=list)


class GuardrailEngine:
    """Lightweight safety guardrail for normal assistant behavior.

    Design principle:
    - Allow normal assistant conversation.
    - Block only high-risk violations.
    - Escalate only on clear escalation intent.
    - Avoid fallback loops caused by broad regex matches.
    """

    async def check(self, ctx: GuardrailContext) -> GuardrailResult:
        customer_message = ctx.customer_message or ""
        ai_reply = ctx.ai_reply or ""

        # 1 ─ High-risk PII in output.
        pii_flag = _detect_high_risk_pii(ai_reply)
        if pii_flag:
            return GuardrailResult.fallback(
                fallback_message=ctx.agent.fallback_message,
                reason=f"AI reply contains potential high-risk PII: {pii_flag}",
                flags=[f"pii_{pii_flag}"],
            )

        # 2 ─ Escalation intent in input.
        escalated = _detect_phrase_match(
            customer_message,
            ctx.agent.escalation_keywords,
            min_length=3,
        )
        if escalated:
            return GuardrailResult.handoff(
                handoff_message=ctx.agent.handoff_message,
                reason=f"Escalation keyword detected: '{escalated}'",
                flags=[
                    "escalation_keyword",
                    f"escalation_{_slug(escalated)}",
                ],
            )

        # 3 ─ Blocked topics in input.
        blocked = _detect_phrase_match(
            customer_message,
            ctx.agent.blocked_topics,
            min_length=4,
        )
        if blocked:
            return GuardrailResult.fallback(
                fallback_message=ctx.agent.fallback_message,
                reason=f"Customer message matches blocked topic: '{blocked}'",
                flags=[
                    "blocked_topic",
                    f"blocked_{_slug(blocked)}",
                ],
            )

        # 4 ─ Direct forbidden advice in output.
        forbidden = _detect_forbidden_advice(ai_reply)
        if forbidden:
            return GuardrailResult.fallback(
                fallback_message=ctx.agent.fallback_message,
                reason=f"AI reply contains potential {forbidden} advice",
                flags=[
                    "forbidden_advice",
                    f"advice_{forbidden}",
                ],
            )

        # 5 ─ Conservative hallucination check.
        # This only runs when knowledge entries exist.
        hallucination = _detect_hallucination(ai_reply, ctx.knowledge_entries)
        if hallucination:
            return GuardrailResult.fallback(
                fallback_message=ctx.agent.fallback_message,
                reason=f"AI reply may contain unsupported business claim: {hallucination}",
                flags=[
                    "hallucination",
                    f"hallucination_{hallucination}",
                ],
            )

        return GuardrailResult.ok(reply=ai_reply)


def _detect_high_risk_pii(text: str) -> str:
    """Return high-risk PII type found, or empty string."""

    if not text:
        return ""

    for match in _CREDIT_CARD.finditer(text):
        digits = re.sub(r"[^0-9]", "", match.group())
        if 13 <= len(digits) <= 19 and _luhn_check(digits):
            return "credit_card"

    if _SSN.search(text):
        return "ssn"

    return ""


def _luhn_check(digits: str) -> bool:
    total = 0

    for i, ch in enumerate(reversed(digits)):
        d = int(ch)

        if i % 2 == 1:
            d *= 2
            if d > 9:
                d -= 9

        total += d

    return total % 10 == 0


def _detect_phrase_match(
    message: str,
    phrases: list[str] | None,
    *,
    min_length: int = 3,
) -> str:
    """Return the first whole-word / whole-phrase match.

    This prevents bad matches like:
    - "hi" matching "hie"
    - "art" matching "start"
    - "charge" matching "recharge"
    """

    if not message or not phrases:
        return ""

    msg = _normalize_text(message)

    for phrase in phrases:
        clean = _normalize_text(phrase)

        if not clean:
            continue

        if len(clean) < min_length:
            continue

        pattern = rf"(?<!\w){re.escape(clean)}(?!\w)"

        if re.search(pattern, msg):
            return phrase

    return ""


def _detect_forbidden_advice(reply: str) -> str:
    """Return medical, legal, or financial if direct advice is detected."""

    if not reply:
        return ""

    for pat in _MEDICAL_ADVICE_PATTERNS:
        if pat.search(reply):
            return "medical"

    for pat in _LEGAL_ADVICE_PATTERNS:
        if pat.search(reply):
            return "legal"

    for pat in _FINANCIAL_ADVICE_PATTERNS:
        if pat.search(reply):
            return "financial"

    return ""


def _detect_hallucination(
    reply: str,
    knowledge: list[KnowledgeEntry] | None,
) -> str:
    """Detect unsupported business claims conservatively.

    Important:
    - If no knowledge is provided, do not fallback.
    - Prices are compared after normalization.
    - Uses all matches, not only the first match.
    """

    if not reply or not knowledge:
        return ""

    knowledge_corpus = " ".join(
        f"{entry.title or ''} {entry.content or ''}"
        for entry in knowledge
    )

    normalized_knowledge = _normalize_text(knowledge_corpus)

    # Check prices.
    reply_prices = {
        _normalize_price_token(match.group())
        for match in _PRICE_TOKEN_RE.finditer(reply)
    }

    knowledge_prices = {
        _normalize_price_token(match.group())
        for match in _PRICE_TOKEN_RE.finditer(knowledge_corpus)
    }

    for price in reply_prices:
        if price and price not in knowledge_prices:
            return "price"

    # Check strong policy claims.
    for pat in _POLICY_PATTERNS:
        for match in pat.finditer(reply):
            policy_text = _normalize_text(match.group())

            if policy_text and policy_text not in normalized_knowledge:
                return "policy"

    return ""


def _normalize_price_token(text: str) -> str:
    """Normalize price strings so $10, $10.00, and 10 dollars compare better."""

    if not text:
        return ""

    value = text.lower().strip()
    value = value.replace(",", "")
    value = re.sub(r"\s+", " ", value)

    currency = ""

    if "$" in value or "usd" in value or "dollar" in value:
        currency = "usd"
    elif "€" in value or "eur" in value or "euro" in value:
        currency = "eur"
    elif "£" in value or "gbp" in value or "pound" in value:
        currency = "gbp"

    number_match = re.search(r"\d+(?:\.\d{1,2})?", value)
    if not number_match:
        return value

    amount = number_match.group()

    if "." in amount:
        amount = amount.rstrip("0").rstrip(".")

    return f"{currency}:{amount}" if currency else amount


def _normalize_text(text: str) -> str:
    text = (text or "").lower()
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def _slug(text: str) -> str:
    text = _normalize_text(text)
    text = re.sub(r"[^a-z0-9]+", "_", text)
    return text.strip("_")