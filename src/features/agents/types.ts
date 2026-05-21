import { z } from "zod";

export type LLMProvider = "openai" | "anthropic" | "deepseek";
export type ResponseStyle = "friendly" | "professional" | "casual" | "formal" | "concise";
export type AgentStatus = "active" | "disabled";

export interface Agent {
  id: string;
  workspace_id: string;
  name: string;
  business_name: string | null;
  status: AgentStatus;
  is_default: boolean;
  tone: string | null;
  business_description: string | null;
  fallback_message: string;
  handoff_message: string;
  response_style: ResponseStyle;
  escalation_keywords: string[];
  allowed_topics: string[];
  blocked_topics: string[];
  business_hours_start: string | null;
  business_hours_end: string | null;
  business_hours_timezone: string;
  provider: LLMProvider;
  model: string;
  temperature: number;
  max_tokens: number;
  auto_reply_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export const PROVIDER_MODELS: Record<LLMProvider, { value: string; label: string }[]> = {
  anthropic: [
    { value: "claude-opus-4-7", label: "Claude Opus 4.7 — Best reasoning" },
    { value: "claude-sonnet-4-6", label: "Claude Sonnet 4.6 — Balanced" },
    { value: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5 — Fastest" },
  ],
  openai: [
    { value: "gpt-4o", label: "GPT-4o — Most capable" },
    { value: "gpt-4o-mini", label: "GPT-4o Mini — Fast & affordable" },
  ],
  deepseek: [
    { value: "deepseek-chat", label: "DeepSeek Chat" },
    { value: "deepseek-reasoner", label: "DeepSeek Reasoner" },
  ],
};

export const PROVIDER_LABELS: Record<LLMProvider, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  deepseek: "DeepSeek",
};

export const RESPONSE_STYLE_LABELS: Record<ResponseStyle, string> = {
  friendly: "Friendly",
  professional: "Professional",
  casual: "Casual",
  formal: "Formal",
  concise: "Concise",
};

// Onboarding create (minimal required fields)
export const createAgentSchema = z.object({
  name: z.string().min(1, "Agent name is required").max(100),
  business_description: z.string().max(2000).optional().or(z.literal("")),
  provider: z.enum(["openai", "anthropic", "deepseek"] as const),
  model: z.string().min(1, "Model is required"),
});

export type CreateAgentInput = z.infer<typeof createAgentSchema> & {
  workspace_id: string;
};

// Full update form
export const updateAgentSchema = z.object({
  name: z.string().min(1, "Name is required").max(100).optional(),
  business_name: z.string().max(200).nullable().optional(),
  business_description: z.string().max(2000).nullable().optional(),
  tone: z.string().max(64).nullable().optional(),
  response_style: z
    .enum(["friendly", "professional", "casual", "formal", "concise"] as const)
    .optional(),
  fallback_message: z.string().min(1).max(1000).optional(),
  handoff_message: z.string().min(1).max(1000).optional(),
  provider: z.enum(["openai", "anthropic", "deepseek"] as const).optional(),
  model: z.string().min(1).max(64).optional(),
  temperature: z.number().min(0).max(1).optional(),
  max_tokens: z.number().int().min(1).max(8192).optional(),
  auto_reply_enabled: z.boolean().optional(),
  status: z.enum(["active", "disabled"] as const).optional(),
  escalation_keywords: z.array(z.string()).optional(),
  allowed_topics: z.array(z.string()).optional(),
  blocked_topics: z.array(z.string()).optional(),
});

export type UpdateAgentInput = z.infer<typeof updateAgentSchema>;

// ── Guardrail types ───────────────────────────────────────────────────────

export type GuardrailAction = "send_reply" | "fallback" | "handoff" | "ignore";

export interface GuardrailLog {
  id: string;
  agent_id: string | null;
  conversation_id: string | null;
  action: GuardrailAction;
  flags: string[];
  reason: string | null;
  customer_message_preview: string | null;
  created_at: string;
}

export interface GuardrailLogList {
  items: GuardrailLog[];
  total: number;
  page: number;
  page_size: number;
}

export interface GuardrailTestInput {
  customer_message: string;
  ai_reply: string;
}

export interface GuardrailTestResult {
  action: GuardrailAction;
  flags: string[];
  reason: string | null;
  checks_passed: boolean;
}
