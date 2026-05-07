"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ConversationList } from "@/components/inbox/conversation-list";
import { MessageThread } from "@/components/inbox/message-thread";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import { useConversations } from "@/features/inbox/hooks/use-inbox";
import { cn } from "@/lib/cn";
import { Inbox, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { ConversationStatus } from "@/features/inbox/types";

const STATUS_FILTERS = ["all", "open", "needs_human", "bot_active", "closed"] as const;
type FilterValue = (typeof STATUS_FILTERS)[number];

const FILTER_LABELS: Record<FilterValue, string> = {
  all: "All",
  open: "Open",
  needs_human: "Needs Human",
  bot_active: "Bot Active",
  closed: "Closed",
};

export default function InboxPage() {
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<FilterValue>("all");

  const { data: workspaces, isLoading: wsLoading } = useWorkspaces();
  const workspace = workspaces?.[0] ?? null;

  const activeStatus: ConversationStatus | undefined =
    statusFilter === "all" ? undefined : statusFilter;

  const {
    data: conversations,
    isLoading: convsLoading,
  } = useConversations(workspace?.id, activeStatus);

  const isLoading = wsLoading || convsLoading;

  function handleFilterChange(filter: FilterValue) {
    setStatusFilter(filter);
    setSelectedConversationId(null);
  }

  const filterBar = (
    <div className="flex items-center gap-1.5 flex-wrap">
      {STATUS_FILTERS.map((f) => (
        <button
          key={f}
          type="button"
          onClick={() => handleFilterChange(f)}
          className={cn(
            "h-8 rounded-full px-3 text-[13px] transition-colors",
            statusFilter === f
              ? "bg-[#6366f1] text-white"
              : "bg-[rgba(0,0,0,0.04)] text-[rgba(0,0,0,0.55)] hover:bg-[rgba(0,0,0,0.08)]",
          )}
        >
          {FILTER_LABELS[f]}
        </button>
      ))}
    </div>
  );

  if (!wsLoading && !workspace) {
    return (
      <div>
        <PageHeader title="Inbox" description="View and manage all your conversations." />
        <EmptyState
          icon={Inbox}
          title="No workspace"
          description="Create a workspace first to view your inbox."
          action={
            <Button size="pill" asChild>
              <Link href="/dashboard/onboarding">Get started</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Inbox"
        description="View and manage all your conversations in one place."
        actions={filterBar}
      />

      <div className="flex h-[calc(100vh-10rem)] gap-0 overflow-hidden rounded-xl border border-[rgba(0,0,0,0.06)]">
        {/* Left panel — conversation list */}
        <div className="w-80 shrink-0 border-r border-[rgba(0,0,0,0.06)] overflow-y-auto">
          <ConversationList
            conversations={conversations ?? []}
            selectedId={selectedConversationId}
            onSelect={setSelectedConversationId}
            isLoading={isLoading}
          />
        </div>

        {/* Right panel — message thread */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {selectedConversationId && workspace ? (
            <MessageThread
              conversationId={selectedConversationId}
              workspaceId={workspace.id}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-8">
              <MessageCircle className="h-12 w-12 text-[rgba(0,0,0,0.2)]" />
              <p className="text-[14px] text-muted-foreground">
                Select a conversation to view messages
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
