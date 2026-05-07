"use client";

import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import {
  KnowledgeCard,
  KnowledgeCardSkeleton,
} from "@/components/knowledge/knowledge-card";
import { CreateKnowledgeForm } from "@/components/knowledge/knowledge-form";
import { Button } from "@/components/ui/button";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import { useKnowledgeList } from "@/features/knowledge/hooks/use-knowledge";
import { BookOpen, Plus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function KnowledgePage() {
  const [showCreate, setShowCreate] = useState(false);

  const { data: workspaces, isLoading: wsLoading } = useWorkspaces();
  const workspace = workspaces?.[0] ?? null;

  const {
    data,
    isLoading: listLoading,
    isError,
    refetch,
  } = useKnowledgeList(workspace?.id);

  const isLoading = wsLoading || listLoading;
  const entries = data?.items ?? [];
  const total = data?.meta.total ?? 0;

  return (
    <div>
      <PageHeader
        title="Knowledge"
        description="Teach your AI about your business — products, policies, FAQs, and more."
        actions={
          workspace && (
            <Button size="pill" onClick={() => setShowCreate(true)}>
              <Plus className="h-4 w-4" />
              Add Entry
            </Button>
          )
        }
      />

      {/* Inline create panel */}
      {showCreate && workspace && (
        <div className="dashboard-panel p-6 mb-6 max-w-2xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="type-tile-heading">New knowledge entry</h3>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-[rgba(0,0,0,0.04)] hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <CreateKnowledgeForm
            workspaceId={workspace.id}
            onSuccess={() => setShowCreate(false)}
          />
        </div>
      )}

      {isLoading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <KnowledgeCardSkeleton key={i} />
          ))}
        </div>
      )}

      {!isLoading && isError && (
        <ErrorState
          title="Failed to load knowledge"
          description="Could not retrieve your knowledge entries. Please try again."
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && !workspace && (
        <EmptyState
          icon={BookOpen}
          title="No workspace selected"
          description="Create a workspace first to manage your knowledge base."
          action={
            <Button size="pill" asChild>
              <Link href="/dashboard/onboarding">Get started</Link>
            </Button>
          }
        />
      )}

      {!isLoading && !isError && workspace && entries.length === 0 && !showCreate && (
        <EmptyState
          icon={BookOpen}
          title="No knowledge entries yet"
          description="Add information about your business so your AI can answer customer questions accurately."
          action={
            <Button size="pill" onClick={() => setShowCreate(true)}>
              <Plus className="h-4 w-4" />
              Add Entry
            </Button>
          }
        />
      )}

      {!isLoading && !isError && workspace && entries.length > 0 && (
        <>
          {total > entries.length && (
            <p className="mb-4 text-[13px] text-muted-foreground">
              Showing {entries.length} of {total} entries
            </p>
          )}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {entries.map((entry) => (
              <KnowledgeCard key={entry.id} entry={entry} workspaceId={workspace.id} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
