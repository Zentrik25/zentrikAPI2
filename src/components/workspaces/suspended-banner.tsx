"use client";

import { AlertTriangle } from "lucide-react";
import type { WorkspaceStatus } from "@/features/workspaces/types";

interface SuspendedBannerProps {
  status: WorkspaceStatus;
}

export function SuspendedBanner({ status }: SuspendedBannerProps) {
  if (status !== "SUSPENDED") return null;

  return (
    <div className="mb-6 flex items-start gap-3 rounded-lg border border-chart-3/40 bg-chart-3/10 px-4 py-3 text-chart-3">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        <p className="type-caption font-medium">
          This workspace is suspended
        </p>
        <p className="type-micro text-chart-3/80">
          Suspended workspaces are read-only. Contact support to reactivate.
        </p>
      </div>
    </div>
  );
}
