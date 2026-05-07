"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createAgentSchema,
  PROVIDER_MODELS,
  type CreateAgentInput,
} from "@/features/agents/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface StepConfigureAgentProps {
  workspaceId: string;
  onComplete: (agentId: string, name: string) => void;
}

type FormValues = Omit<CreateAgentInput, "workspace_id">;

export function StepConfigureAgent({ workspaceId, onComplete }: StepConfigureAgentProps) {
  const [selectedProvider, setSelectedProvider] = useState<"openai" | "anthropic" | "deepseek">("anthropic");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(createAgentSchema),
    defaultValues: {
      name: "",
      business_description: "",
      provider: "anthropic",
      model: "claude-sonnet-4-6",
    },
  });

  function handleProviderChange(p: "openai" | "anthropic" | "deepseek") {
    setSelectedProvider(p);
    setValue("provider", p);
    setValue("model", PROVIDER_MODELS[p][0].value);
  }

  async function onSubmit(data: FormValues) {
    if (!UUID_RE.test(workspaceId)) {
      toast.error("Invalid workspace reference. Please restart onboarding.");
      return;
    }

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
      const accessToken = localStorage.getItem("zentrik.access_token");

      const body: CreateAgentInput = { ...data, workspace_id: workspaceId };

      const res = await fetch(`${baseUrl}/api/v1/agents`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to create agent");
      }

      const envelope = await res.json();
      // Backend wraps: { data: { agent: { ... } } }
      const agent = envelope?.data?.agent ?? envelope?.data;

      if (!agent?.id || !UUID_RE.test(agent.id)) {
        throw new Error("Server returned an invalid agent ID");
      }

      localStorage.setItem("onboarding.agent_id", agent.id);
      localStorage.setItem("onboarding.agent_name", agent.name);
      onComplete(agent.id, agent.name);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create agent");
    }
  }

  const providerOptions = [
    { value: "anthropic" as const, label: "Anthropic" },
    { value: "openai" as const, label: "OpenAI" },
    { value: "deepseek" as const, label: "DeepSeek" },
  ];

  return (
    <div className="dashboard-panel p-6 max-w-lg">
      <h2 className="type-tile-heading mb-1">Configure your AI agent</h2>
      <p className="type-caption text-muted-foreground mb-6">
        Define how your AI assistant behaves with customers.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="agent-name">Agent name</Label>
          <Input
            id="agent-name"
            placeholder="Customer Assistant"
            autoFocus
            {...register("name")}
          />
          {errors.name && (
            <p className="type-micro text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="agent-desc">What does your business do?</Label>
          <textarea
            id="agent-desc"
            rows={3}
            className="form-control resize-y min-h-[80px]"
            placeholder="We sell handmade furniture. Our team helps customers with orders, delivery, and product questions."
            {...register("business_description")}
          />
          <p className="type-micro text-muted-foreground">
            This helps the AI give accurate, on-brand answers.
          </p>
        </div>

        <div className="space-y-2">
          <Label>AI Provider</Label>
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
          <Label htmlFor="agent-model">Model</Label>
          <select id="agent-model" className="form-control" {...register("model")}>
            {PROVIDER_MODELS[selectedProvider].map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <Button type="submit" size="pill" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSubmitting ? "Creating..." : "Create Agent"}
        </Button>
      </form>
    </div>
  );
}
