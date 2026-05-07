"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { InviteMemberDialog } from "@/components/workspaces/invite-member-dialog";
import { MembersTable } from "@/components/workspaces/members-table";
import { SuspendedBanner } from "@/components/workspaces/suspended-banner";
import { useWorkspace } from "@/features/workspaces/hooks/use-workspaces";
import { useAuth } from "@/providers/auth-provider";
import { useParams } from "next/navigation";

// Placeholder members until backend supports listing
const PLACEHOLDER_MEMBERS = [
  {
    user_id: "placeholder-1",
    workspace_id: "",
    role: "OWNER" as const,
    name: "You",
    email: "you@example.com",
    joined_at: new Date().toISOString(),
  },
];

export default function WorkspaceMembersPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { data: workspace, isLoading, isError, refetch } = useWorkspace(id);

  if (isLoading) {
    return (
      <div>
        <div className="mb-8">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="mt-1 h-5 w-72" />
        </div>
        <Skeleton className="h-64 w-full" />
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
        title={`${workspace.name} — Members`}
        description="Manage team members and their roles."
        actions={<InviteMemberDialog workspaceId={workspace.id} />}
      />

      <SuspendedBanner status={workspace.status} />

      <div className="rounded-lg border border-chart-3/30 bg-chart-3/5 px-4 py-3 mb-6">
        <p className="type-micro text-muted-foreground">
          The members list currently shows a placeholder. The backend member
          listing endpoints are not yet available.
        </p>
      </div>

      <MembersTable
        members={PLACEHOLDER_MEMBERS}
        isLoading={false}
        currentUserId={user?.id}
      />
    </div>
  );
}
