"use client";

import { ErrorState } from "@/components/shared/error-state";

interface DashboardErrorProps {
  error: Error;
  reset: () => void;
}

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  return (
    <div className="dashboard-shell">
      <div className="flex min-h-screen items-center justify-center">
        <ErrorState
          title="Something went wrong"
          description={error.message || "An unexpected error occurred."}
          onRetry={reset}
        />
      </div>
    </div>
  );
}
