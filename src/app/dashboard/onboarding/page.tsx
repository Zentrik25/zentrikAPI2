"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Stepper } from "@/components/onboarding/stepper";
import { StepSelectWorkspace } from "@/components/onboarding/step-select-workspace";
import { StepConnectWhatsApp } from "@/components/onboarding/step-connect-whatsapp";
import { StepConfigureAgent } from "@/components/onboarding/step-configure-agent";
import { StepAddKnowledge } from "@/components/onboarding/step-add-knowledge";
import { StepTestBot } from "@/components/onboarding/step-test-bot";
import { StepGoLive } from "@/components/onboarding/step-go-live";
import type { OnboardingStepKey } from "@/features/onboarding/types";
import { useWhatsAppConfig } from "@/features/channels/whatsapp/hooks/use-whatsapp-config";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STORAGE_KEY = "onboarding.workspace_id";

function safeLocalStorageGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function loadPersisted(): {
  workspaceId: string | null;
  workspaceName: string | null;
  agentId: string | null;
  agentName: string | null;
  knowledgeId: string | null;
} {
  if (typeof window === "undefined") {
    return {
      workspaceId: null,
      workspaceName: null,
      agentId: null,
      agentName: null,
      knowledgeId: null,
    };
  }

  const rawId = safeLocalStorageGet(STORAGE_KEY);
  const workspaceId = rawId && UUID_RE.test(rawId) ? rawId : null;

  if (!workspaceId) {
    // Clean up invalid entries so user starts fresh
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("onboarding.workspace_name");
      localStorage.removeItem("onboarding.agent_id");
      localStorage.removeItem("onboarding.agent_name");
      localStorage.removeItem("onboarding.knowledge_id");
    } catch {
      // ignore
    }
    return {
      workspaceId: null,
      workspaceName: null,
      agentId: null,
      agentName: null,
      knowledgeId: null,
    };
  }

  return {
    workspaceId,
    workspaceName: safeLocalStorageGet("onboarding.workspace_name"),
    agentId: safeLocalStorageGet("onboarding.agent_id"),
    agentName: safeLocalStorageGet("onboarding.agent_name"),
    knowledgeId: safeLocalStorageGet("onboarding.knowledge_id"),
  };
}

export default function OnboardingPage() {
  const router = useRouter();

  // State
  const [currentStep, setCurrentStep] = useState<OnboardingStepKey>("workspace");
  const [completedSteps, setCompletedSteps] = useState<Set<OnboardingStepKey>>(new Set());
  const [failedStep, setFailedStep] = useState<OnboardingStepKey | null>(null);

  const { data: waConfig } = useWhatsAppConfig();

  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [workspaceName, setWorkspaceName] = useState<string | null>(null);
  const [agentId, setAgentId] = useState<string | null>(null);
  const [agentName, setAgentName] = useState<string | null>(null);
  const [knowledgeId, setKnowledgeId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const persisted = loadPersisted();
    if (persisted.workspaceId) {
      setWorkspaceId(persisted.workspaceId);
      setWorkspaceName(persisted.workspaceName);

      // Recover progress
      const completed = new Set<OnboardingStepKey>(["workspace"]);

      if (persisted.agentId) {
        setAgentId(persisted.agentId);
        setAgentName(persisted.agentName);
        completed.add("agent");
        completed.add("whatsapp"); // Must have completed whatsapp to get here
      }

      if (persisted.knowledgeId) {
        setKnowledgeId(persisted.knowledgeId);
        completed.add("knowledge");
      }

      setCompletedSteps(completed);

      // Set next step
      if (!persisted.agentId) {
        setCurrentStep("whatsapp");
      } else if (!persisted.knowledgeId) {
        setCurrentStep("knowledge");
      } else {
        setCurrentStep("test");
      }
    }

    setHydrated(true);
  }, []);

  // If WhatsApp is already live, skip the connect step and jump to golive.
  useEffect(() => {
    if (!hydrated) return;
    if (currentStep !== "whatsapp") return;
    if (waConfig?.status !== "active") return;

    setCompletedSteps((prev) => new Set([...prev, "whatsapp"]));
    setCurrentStep("golive");
  }, [hydrated, currentStep, waConfig]);

  const advance = useCallback((key: OnboardingStepKey) => {
    setCompletedSteps((prev) => new Set([...prev, key]));
    setFailedStep(null);

    const order: OnboardingStepKey[] = [
      "workspace",
      "whatsapp",
      "agent",
      "knowledge",
      "test",
      "golive",
    ];
    const idx = order.indexOf(key);
    if (idx >= 0 && idx < order.length - 1) {
      setCurrentStep(order[idx + 1]);
    }
  }, []);

  // Step 1: workspace created
  const handleWorkspaceComplete = useCallback(
    (id: string, name: string) => {
      setWorkspaceId(id);
      setWorkspaceName(name);
      localStorage.setItem(STORAGE_KEY, id);
      localStorage.setItem("onboarding.workspace_name", name);
      advance("workspace");
    },
    [advance],
  );

  // Step 2: whatsapp connected
  const handleWhatsAppComplete = useCallback(() => {
    advance("whatsapp");
  }, [advance]);

  // Step 3: agent created
  const handleAgentComplete = useCallback(
    (id: string, name: string) => {
      setAgentId(id);
      setAgentName(name);
      localStorage.setItem("onboarding.agent_id", id);
      localStorage.setItem("onboarding.agent_name", name);
      advance("agent");
    },
    [advance],
  );

  // Step 4: knowledge added
  const handleKnowledgeComplete = useCallback(
    (id?: string) => {
      if (id) setKnowledgeId(id);
      advance("knowledge");
    },
    [advance],
  );

  // Step 4: knowledge skipped
  const handleKnowledgeSkip = useCallback(() => {
    advance("knowledge");
  }, [advance]);

  // Step 5: test complete
  const handleTestComplete = useCallback(() => {
    advance("test");
  }, [advance]);

  // Step 6: go to dashboard
  const handleGoLive = useCallback(() => {
    // Clear onboarding state
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("onboarding.")) localStorage.removeItem(key);
    });
    router.push("/dashboard");
  }, [router]);

  if (!hydrated) {
    return null;
  }

  const summaryItems = [
    { label: "Workspace", value: workspaceName || "—" },
    { label: "WhatsApp", value: "Connected" },
    { label: "AI Agent", value: agentName || "—" },
    { label: "Knowledge", value: knowledgeId ? "Configured" : "Skipped" },
  ];

  return (
    <div>
      <PageHeader
        title="Onboarding"
        description="Set up your workspace and start using Zentrik."
      />

      <Stepper
        currentStep={currentStep}
        completedSteps={completedSteps}
        failedStep={failedStep}
      />

      {currentStep === "workspace" && !workspaceId && (
        <StepSelectWorkspace onComplete={handleWorkspaceComplete} />
      )}

      {currentStep === "whatsapp" && workspaceId && (
        <StepConnectWhatsApp
          workspaceId={workspaceId}
          onComplete={handleWhatsAppComplete}
        />
      )}

      {currentStep === "agent" && workspaceId && (
        <StepConfigureAgent
          workspaceId={workspaceId}
          onComplete={handleAgentComplete}
        />
      )}

      {currentStep === "knowledge" && workspaceId && (
        <StepAddKnowledge
          workspaceId={workspaceId}
          onComplete={handleKnowledgeComplete}
          onSkip={handleKnowledgeSkip}
        />
      )}

      {currentStep === "test" && workspaceId && (
        <StepTestBot
          workspaceId={workspaceId}
          onComplete={handleTestComplete}
        />
      )}

      {currentStep === "golive" && workspaceId && (
        <StepGoLive
          workspaceId={workspaceId}
          workspaceName={workspaceName ?? "Your workspace"}
          summary={summaryItems}
          onComplete={handleGoLive}
        />
      )}
    </div>
  );
}
