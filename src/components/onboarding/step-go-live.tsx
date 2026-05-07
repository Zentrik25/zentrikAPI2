"use client";

import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, Rocket } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface SummaryItem {
  label: string;
  value: string;
}

interface StepGoLiveProps {
  workspaceId: string;
  workspaceName: string;
  summary: SummaryItem[];
  onComplete: () => void;
}

export function StepGoLive({ workspaceId, workspaceName, summary, onComplete }: StepGoLiveProps) {
  const [activating, setActivating] = useState(false);
  const [activated, setActivated] = useState(false);

  async function handleActivate() {
    if (!UUID_RE.test(workspaceId)) {
      toast.error("Invalid workspace reference. Please restart onboarding.");
      return;
    }

    setActivating(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
      const accessToken = localStorage.getItem("zentrik.access_token");

      const res = await fetch(`${baseUrl}/api/v1/workspaces/${workspaceId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ status: "ACTIVE" }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to activate workspace");
      }

      setActivated(true);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to activate workspace",
      );
    } finally {
      setActivating(false);
    }
  }

  if (activated) {
    return (
      <div className="dashboard-panel p-8 max-w-lg text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-chart-2/20 mb-6">
          <Rocket className="h-8 w-8 text-chart-2" />
        </div>
        <h2 className="type-tile-heading">You&apos;re live!</h2>
        <p className="mt-2 type-body text-muted-foreground">
          {workspaceName} is now active. Your AI agent is ready to handle
          customer conversations on WhatsApp.
        </p>
        <Button
          onClick={onComplete}
          size="pill"
          className="mt-8 w-full"
        >
          Go to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="dashboard-panel p-6 max-w-lg">
      <h2 className="type-tile-heading mb-1">Ready to go live</h2>
      <p className="type-caption text-muted-foreground mb-6">
        Review your setup and activate your workspace.
      </p>

      {/* Summary */}
      <div className="space-y-3 mb-8">
        {summary.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-lg bg-surface-inset px-4 py-3"
          >
            <span className="type-caption text-muted-foreground">
              {item.label}
            </span>
            <span className="type-caption font-medium text-right max-w-[60%] truncate">
              {item.value}
            </span>
          </div>
        ))}

        <div className="flex items-center justify-between rounded-lg bg-chart-2/10 px-4 py-3">
          <span className="type-caption text-muted-foreground">Status</span>
          <span className="flex items-center gap-1.5 type-caption font-medium text-chart-2">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Ready to activate
          </span>
        </div>
      </div>

      <Button
        onClick={handleActivate}
        size="pill"
        className="w-full"
        disabled={activating}
      >
        {activating && <Loader2 className="h-4 w-4 animate-spin" />}
        {activating ? "Activating..." : "Go Live"}
      </Button>

      <p className="mt-4 type-micro text-muted-foreground text-center">
        This will change your workspace status to Active and make your AI agent
        available on WhatsApp.
      </p>
    </div>
  );
}
