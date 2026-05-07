"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { EditKnowledgeForm } from "@/components/knowledge/knowledge-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import { useKnowledgeEntry } from "@/features/knowledge/hooks/use-knowledge";
import { KNOWLEDGE_TYPE_LABELS } from "@/features/knowledge/types";
import { ArrowLeft, BookOpen } from "lucide-react";
import Link from "next/link";
import { use } from "react";

interface KnowledgeEntryPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ workspace_id?: string }>;
}

export default function KnowledgeEntryPage({
  params,
  searchParams,
}: KnowledgeEntryPageProps) {
  const { id: knowledgeId } = use(params);
  const { workspace_id: wsFromQuery } = use(searchParams);

  const { data: workspaces, isLoading: wsLoading } = useWorkspaces();
  const workspaceId = wsFromQuery ?? workspaces?.[0]?.id ?? null;

  const {
    data: entry,
    isLoading: entryLoading,
    isError,
    refetch,
  } = useKnowledgeEntry(workspaceId, knowledgeId);

  const isLoading = wsLoading || entryLoading;

  return (
    <div>
      <div className="mb-6">
        <Button variant="ghost" size="sm" className="-ml-2" asChild>
          <Link href="/dashboard/knowledge">
            <ArrowLeft className="h-4 w-4" />
            Back to Knowledge
          </Link>
        </Button>
      </div>

      {isLoading && (
        <>
          <div className="mb-8">
            <Skeleton className="h-9 w-56" />
            <Skeleton className="mt-2 h-5 w-40" />
          </div>
          <div className="dashboard-panel p-6 max-w-2xl space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </>
      )}

      {!isLoading && isError && (
        <ErrorState
          title="Failed to load entry"
          description="Could not retrieve this knowledge entry. Please try again."
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && entry && workspaceId && (
        <>
          <PageHeader
            title={entry.title}
            description={`${KNOWLEDGE_TYPE_LABELS[entry.knowledge_type]} · Last updated ${new Date(entry.updated_at).toLocaleDateString()}`}
            actions={
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgba(0,0,0,0.04)]">
                <BookOpen className="h-4 w-4 text-[rgba(0,0,0,0.48)]" />
              </div>
            }
          />
          <div className="dashboard-panel p-6 max-w-2xl">
            <EditKnowledgeForm entry={entry} workspaceId={workspaceId} />
          </div>
        </>
      )}
    </div>
  );
}
