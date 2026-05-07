"use client";

import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { AgentCard, AgentCardSkeleton } from "@/components/agents/agent-card";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import { useAgents } from "@/features/agents/hooks/use-agents";
import { Bot } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function AgentsPage() {
  const { data: workspaces, isLoading: wsLoading } = useWorkspaces();
  const workspace = workspaces?.[0] ?? null;

  const {
    data: agents,
    isLoading: agentsLoading,
    isError,
    refetch,
  } = useAgents(workspace?.id);

  const isLoading = wsLoading || agentsLoading;

  return (
    <div>
      <PageHeader
        title="Agents"
        description="AI agents that automatically reply to your WhatsApp messages."
        actions={
          workspace && (
            <Button size="pill" asChild>
              <Link href={`/dashboard/onboarding`}>
                <Plus className="h-4 w-4" />
                New Agent
              </Link>
            </Button>
          )
        }
      />

      {isLoading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <AgentCardSkeleton key={i} />
          ))}
        </div>
      )}

      {!isLoading && isError && (
        <ErrorState
          title="Failed to load agents"
          description="Could not retrieve your agents. Please try again."
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && !workspace && (
        <EmptyState
          icon={Bot}
          title="No workspace selected"
          description="Create a workspace first to manage your AI agents."
          action={
            <Button size="pill" asChild>
              <Link href="/dashboard/onboarding">Get started</Link>
            </Button>
          }
        />
      )}

      {!isLoading && !isError && workspace && agents && agents.length === 0 && (
        <EmptyState
          icon={Bot}
          title="No agents yet"
          description="Create your first AI agent to start automatically responding to customers."
          action={
            <Button size="pill" asChild>
              <Link href="/dashboard/onboarding">
                <Plus className="h-4 w-4" />
                Create Agent
              </Link>
            </Button>
          }
        />
      )}

      {!isLoading && !isError && workspace && agents && agents.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} workspaceId={workspace.id} />
          ))}
        </div>
      )}
    </div>
  );
}
