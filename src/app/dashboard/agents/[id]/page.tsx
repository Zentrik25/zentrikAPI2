"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { AgentSettingsForm } from "@/components/agents/agent-settings-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import { useAgent } from "@/features/agents/hooks/use-agents";
import { ArrowLeft, Bot } from "lucide-react";
import Link from "next/link";
import { use } from "react";

interface AgentPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ workspace_id?: string }>;
}

export default function AgentPage({ params, searchParams }: AgentPageProps) {
  const { id: agentId } = use(params);
  const { workspace_id: wsFromQuery } = use(searchParams);

  const { data: workspaces, isLoading: wsLoading } = useWorkspaces();
  const workspaceId = wsFromQuery ?? workspaces?.[0]?.id ?? null;

  const {
    data: agent,
    isLoading: agentLoading,
    isError,
    refetch,
  } = useAgent(workspaceId, agentId);

  const isLoading = wsLoading || agentLoading;

  return (
    <div>
      <div className="mb-6">
        <Button variant="ghost" size="sm" className="-ml-2" asChild>
          <Link href="/dashboard/agents">
            <ArrowLeft className="h-4 w-4" />
            Back to Agents
          </Link>
        </Button>
      </div>

      {isLoading && (
        <>
          <div className="mb-8 flex items-start justify-between gap-4">
            <div>
              <Skeleton className="h-9 w-48" />
              <Skeleton className="mt-2 h-5 w-72" />
            </div>
          </div>
          <div className="space-y-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="dashboard-panel p-6">
                <Skeleton className="mb-4 h-6 w-32" />
                <div className="space-y-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-20 w-full" />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {!isLoading && isError && (
        <ErrorState
          title="Failed to load agent"
          description="Could not retrieve this agent's settings. Please try again."
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && agent && workspaceId && (
        <>
          <PageHeader
            title={agent.name}
            description={`Configure your AI agent · ${agent.provider} / ${agent.model}`}
            actions={
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6366f1]/[0.08]">
                  <Bot className="h-4 w-4 text-[#6366f1]" />
                </div>
              </div>
            }
          />
          <AgentSettingsForm agent={agent} workspaceId={workspaceId} />
        </>
      )}
    </div>
  );
}
