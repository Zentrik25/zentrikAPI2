"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { DangerZone } from "@/components/workspaces/danger-zone";
import { SuspendedBanner } from "@/components/workspaces/suspended-banner";
import { WorkspaceSettingsForm } from "@/components/workspaces/workspace-settings-form";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspaces";
import { STATUS_LABELS } from "@/features/workspaces/types";
import { useParams } from "next/navigation";

export default function WorkspaceSettingsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: workspace, isLoading, isError, refetch } = useWorkspace(id);

  if (isLoading) {
    return (
      <div>
        <div className="mb-8">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="mt-1 h-5 w-72" />
        </div>
        <Skeleton className="h-64 w-full max-w-2xl" />
      </div>
    );
  }

  if (isError || !workspace) {
    return (
      <ErrorState
        title="Workspace not found"
        description="This workspace doesn't exist or you don't have access."
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div>
      <PageHeader
        title={workspace.name}
        description={`Workspace settings — ${STATUS_LABELS[workspace.status]}`}
      />

      <SuspendedBanner status={workspace.status} />

      <div className="space-y-8 max-w-2xl">
        <section className="dashboard-panel p-6">
          <h2 className="type-tile-heading mb-5">General</h2>
          <WorkspaceSettingsForm workspace={workspace} />
        </section>

        <section className="dashboard-panel p-6">
          <h2 className="type-tile-heading mb-4">Status</h2>
          <p className="type-body text-muted-foreground">
            Current status:{" "}
            <span className="font-medium text-foreground">
              {STATUS_LABELS[workspace.status]}
            </span>
          </p>
          {workspace.status === "ARCHIVED" && (
            <p className="mt-2 type-caption text-muted-foreground">
              This workspace has been archived and cannot be modified.
            </p>
          )}
        </section>

        {workspace.status !== "ARCHIVED" && (
          <section>
            <DangerZone
              workspaceId={workspace.id}
              workspaceName={workspace.name}
            />
          </section>
        )}
      </div>
    </div>
  );
}
