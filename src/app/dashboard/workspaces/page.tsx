"use client";

import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import {
  WorkspaceCard,
  WorkspaceCardSkeleton,
} from "@/components/workspaces/workspace-card";
import { CreateWorkspaceDialog } from "@/components/workspaces/create-workspace-dialog";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import { Building2 } from "lucide-react";

export default function WorkspacesPage() {
  const { data: workspaces, isLoading, isError, refetch } = useWorkspaces();

  return (
    <div>
      <PageHeader
        title="Workspaces"
        description="Manage your workspaces and their settings."
        actions={!isLoading && workspaces && workspaces.length === 0 ? <CreateWorkspaceDialog /> : undefined}
      />

      {isLoading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <WorkspaceCardSkeleton key={i} />
          ))}
        </div>
      )}

      {isError && (
        <ErrorState
          title="Failed to load workspaces"
          description="Could not retrieve your workspaces. Please try again."
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && workspaces && workspaces.length === 0 && (
        <EmptyState
          icon={Building2}
          title="No workspaces yet"
          description="Create your first workspace to get started."
          action={<CreateWorkspaceDialog />}
        />
      )}

      {!isLoading && !isError && workspaces && workspaces.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((ws) => (
            <WorkspaceCard key={ws.id} workspace={ws} />
          ))}
        </div>
      )}
    </div>
  );
}
