"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  PROVIDER_MODELS,
  RESPONSE_STYLE_LABELS,
  updateAgentSchema,
  type Agent,
  type UpdateAgentInput,
} from "@/features/agents/types";
import { useUpdateAgent } from "@/features/agents/hooks/use-agents";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

interface AgentSettingsFormProps {
  agent: Agent;
  workspaceId: string;
}

function TagInput({
  value,
  onChange,
  placeholder,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  function commit() {
    const trimmed = draft.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setDraft("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit();
    } else if (e.key === "Backspace" && !draft && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div className="min-h-[40px] w-full rounded-lg border border-input bg-background px-3 py-2 flex flex-wrap gap-1.5 focus-within:ring-2 focus-within:ring-ring/30">
      {value.map((tag) => (
        <span
          key={tag}
          className="flex items-center gap-1 rounded-md bg-[rgba(0,0,0,0.06)] px-2 py-0.5 text-[13px]"
        >
          {tag}
          <button
            type="button"
            onClick={() => onChange(value.filter((t) => t !== tag))}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={commit}
        placeholder={value.length === 0 ? placeholder : undefined}
        className="min-w-[100px] flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

export function AgentSettingsForm({ agent, workspaceId }: AgentSettingsFormProps) {
  const updateMutation = useUpdateAgent(workspaceId, agent.id);

  const [selectedProvider, setSelectedProvider] = useState(agent.provider);
  const [escalationKeywords, setEscalationKeywords] = useState<string[]>(
    agent.escalation_keywords ?? [],
  );
  const [allowedTopics, setAllowedTopics] = useState<string[]>(
    agent.allowed_topics ?? [],
  );
  const [blockedTopics, setBlockedTopics] = useState<string[]>(
    agent.blocked_topics ?? [],
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<UpdateAgentInput>({
    resolver: zodResolver(updateAgentSchema),
    defaultValues: {
      name: agent.name,
      business_name: agent.business_name ?? "",
      business_description: agent.business_description ?? "",
      tone: agent.tone ?? "",
      response_style: agent.response_style,
      fallback_message: agent.fallback_message,
      handoff_message: agent.handoff_message,
      provider: agent.provider,
      model: agent.model,
      temperature: agent.temperature,
      max_tokens: agent.max_tokens,
      auto_reply_enabled: agent.auto_reply_enabled,
      status: agent.status,
    },
  });

  useEffect(() => {
    reset({
      name: agent.name,
      business_name: agent.business_name ?? "",
      business_description: agent.business_description ?? "",
      tone: agent.tone ?? "",
      response_style: agent.response_style,
      fallback_message: agent.fallback_message,
      handoff_message: agent.handoff_message,
      provider: agent.provider,
      model: agent.model,
      temperature: agent.temperature,
      max_tokens: agent.max_tokens,
      auto_reply_enabled: agent.auto_reply_enabled,
      status: agent.status,
    });
    setSelectedProvider(agent.provider);
    setEscalationKeywords(agent.escalation_keywords ?? []);
    setAllowedTopics(agent.allowed_topics ?? []);
    setBlockedTopics(agent.blocked_topics ?? []);
  }, [agent, reset]);

  function handleProviderChange(p: typeof selectedProvider) {
    setSelectedProvider(p);
    setValue("provider", p, { shouldDirty: true });
    setValue("model", PROVIDER_MODELS[p][0].value, { shouldDirty: true });
  }

  function onSubmit(data: UpdateAgentInput) {
    updateMutation.mutate({
      ...data,
      escalation_keywords: escalationKeywords,
      allowed_topics: allowedTopics,
      blocked_topics: blockedTopics,
    });
  }

  const autoReply = watch("auto_reply_enabled");
  const currentStatus = watch("status");
  const temperature = watch("temperature") ?? agent.temperature;

  const providerOptions = [
    { value: "anthropic" as const, label: "Anthropic" },
    { value: "openai" as const, label: "OpenAI" },
    { value: "deepseek" as const, label: "DeepSeek" },
  ];

  const responseStyleOptions = Object.entries(RESPONSE_STYLE_LABELS).map(
    ([value, label]) => ({ value, label }),
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Identity */}
      <section className="dashboard-panel p-6 space-y-5">
        <h3 className="type-tile-heading">Identity</h3>

        <div className="space-y-2">
          <Label htmlFor="name">Agent name</Label>
          <Input id="name" placeholder="Molly" {...register("name")} />
          <p className="type-micro text-muted-foreground">The AI persona's name — what customers see.</p>
          {errors.name && (
            <p className="type-micro text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="business_name">Company / brand name</Label>
          <Input id="business_name" placeholder="Acme Corp" {...register("business_name")} />
          <p className="type-micro text-muted-foreground">
            Your actual business name. Keeps the agent from thinking it <em>is</em> the company.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="business_description">Business description</Label>
          <textarea
            id="business_description"
            rows={3}
            className="form-control resize-y min-h-[80px]"
            placeholder="We sell handmade furniture..."
            {...register("business_description")}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tone">Tone / personality</Label>
          <Input
            id="tone"
            placeholder="Warm, helpful, professional"
            {...register("tone")}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="response_style">Response style</Label>
          <select id="response_style" className="form-control" {...register("response_style")}>
            {responseStyleOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Messages */}
      <section className="dashboard-panel p-6 space-y-5">
        <h3 className="type-tile-heading">Messages</h3>

        <div className="space-y-2">
          <Label htmlFor="fallback_message">Fallback message</Label>
          <textarea
            id="fallback_message"
            rows={2}
            className="form-control resize-y"
            placeholder="I'm not sure about that, let me connect you with a team member."
            {...register("fallback_message")}
          />
          <p className="type-micro text-muted-foreground">
            Sent when the AI cannot answer.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="handoff_message">Handoff message</Label>
          <textarea
            id="handoff_message"
            rows={2}
            className="form-control resize-y"
            placeholder="Connecting you to a team member now..."
            {...register("handoff_message")}
          />
          <p className="type-micro text-muted-foreground">
            Sent when escalating to a human agent.
          </p>
        </div>
      </section>

      {/* Guardrails */}
      <section className="dashboard-panel p-6 space-y-5">
        <h3 className="type-tile-heading">Guardrails</h3>

        <div className="space-y-2">
          <Label>Escalation keywords</Label>
          <TagInput
            value={escalationKeywords}
            onChange={setEscalationKeywords}
            placeholder="human, agent, help... (press Enter)"
          />
          <p className="type-micro text-muted-foreground">
            Trigger human handoff when any keyword is detected.
          </p>
        </div>

        <div className="space-y-2">
          <Label>Allowed topics</Label>
          <TagInput
            value={allowedTopics}
            onChange={setAllowedTopics}
            placeholder="orders, delivery, products... (press Enter)"
          />
          <p className="type-micro text-muted-foreground">
            Only respond to these topics. Leave empty for no restriction.
          </p>
        </div>

        <div className="space-y-2">
          <Label>Blocked topics</Label>
          <TagInput
            value={blockedTopics}
            onChange={setBlockedTopics}
            placeholder="pricing, competitors... (press Enter)"
          />
          <p className="type-micro text-muted-foreground">
            Refuse to engage on these topics.
          </p>
        </div>
      </section>

      {/* Model */}
      <section className="dashboard-panel p-6 space-y-5">
        <h3 className="type-tile-heading">AI Model</h3>

        <div className="space-y-2">
          <Label>Provider</Label>
          <div className="flex gap-2">
            {providerOptions.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => handleProviderChange(p.value)}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  selectedProvider === p.value
                    ? "border-primary bg-primary/5 font-medium"
                    : "border-border hover:border-muted-foreground/40"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="model">Model</Label>
          <select id="model" className="form-control" {...register("model")}>
            {PROVIDER_MODELS[selectedProvider].map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="temperature">
            Temperature
            <span className="ml-2 text-[12px] font-normal text-muted-foreground">
              {Number(temperature).toFixed(1)}
            </span>
          </Label>
          <input
            id="temperature"
            type="range"
            min={0}
            max={1}
            step={0.1}
            className="w-full accent-[#6366f1]"
            {...register("temperature", { valueAsNumber: true })}
          />
          <div className="flex justify-between type-micro text-muted-foreground">
            <span>Precise (0.0)</span>
            <span>Creative (1.0)</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="max_tokens">Max tokens</Label>
          <Input
            id="max_tokens"
            type="number"
            min={1}
            max={8192}
            {...register("max_tokens", { valueAsNumber: true })}
          />
          {errors.max_tokens && (
            <p className="type-micro text-destructive">{errors.max_tokens.message}</p>
          )}
        </div>
      </section>

      {/* Behaviour */}
      <section className="dashboard-panel p-6 space-y-5">
        <h3 className="type-tile-heading">Behaviour</h3>

        <div className="flex items-center justify-between gap-4">
          <div>
            <Label htmlFor="auto_reply_enabled" className="cursor-pointer">
              Auto-reply
            </Label>
            <p className="type-micro text-muted-foreground mt-0.5">
              Automatically reply to incoming messages without human approval.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={!!autoReply}
            onClick={() => setValue("auto_reply_enabled", !autoReply, { shouldDirty: true })}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none ${
              autoReply ? "bg-[#6366f1]" : "bg-[rgba(0,0,0,0.12)]"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                autoReply ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <Label className="cursor-pointer">Status</Label>
            <p className="type-micro text-muted-foreground mt-0.5">
              Disabled agents do not process any messages.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={currentStatus === "active"}
            onClick={() =>
              setValue(
                "status",
                currentStatus === "active" ? "disabled" : "active",
                { shouldDirty: true },
              )
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none ${
              currentStatus === "active" ? "bg-[#34c759]" : "bg-[rgba(0,0,0,0.12)]"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                currentStatus === "active" ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </section>

      {/* Save */}
      <div className="flex items-center gap-3">
        <Button
          type="submit"
          size="pill"
          disabled={isSubmitting || updateMutation.isPending}
        >
          {(isSubmitting || updateMutation.isPending) && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          Save changes
        </Button>
        {!isDirty && (
          <span className="type-micro text-muted-foreground">No unsaved changes</span>
        )}
      </div>
    </form>
  );
}
