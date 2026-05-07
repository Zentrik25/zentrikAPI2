"use client";

import { useState } from "react";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/analytics/stat-card";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import { useAnalyticsDashboard } from "@/features/analytics/hooks/use-analytics";
import type { DailyMessageVolume, ConversationStats, AgentStats } from "@/features/analytics/types";

const PERIOD_OPTIONS = [
  { label: "7 days", value: 7 },
  { label: "30 days", value: 30 },
  { label: "60 days", value: 60 },
  { label: "90 days", value: 90 },
] as const;

const STATUS_COLORS: Record<keyof Omit<ConversationStats, "total">, string> = {
  open: "bg-[#6366f1]",
  bot_active: "bg-[#34c759]",
  needs_human: "bg-amber-400",
  closed: "bg-[rgba(0,0,0,0.15)]",
};

const STATUS_LABELS: Record<keyof Omit<ConversationStats, "total">, string> = {
  open: "Open",
  bot_active: "Bot Active",
  needs_human: "Needs Human",
  closed: "Closed",
};

function formatResponseTime(ms: number | null): string {
  if (ms === null) return "—";
  return `${(ms / 1000).toFixed(1)}s`;
}

function formatRate(rate: number | null): string {
  if (rate === null) return "—";
  return `${Math.round(rate * 100)}%`;
}

function MessageVolumeChart({ data }: { data: DailyMessageVolume[] }) {
  if (data.length === 0) {
    return (
      <p className="text-[13px] text-muted-foreground text-center py-8">
        No data for this period
      </p>
    );
  }

  const max = Math.max(...data.map((d) => d.inbound + d.outbound), 1);

  return (
    <div>
      <div className="flex items-center gap-4 mb-4">
        <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#6366f1]" />
          Inbound
        </span>
        <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#34c759]" />
          Outbound
        </span>
      </div>
      <div className="flex items-end gap-[3px] overflow-x-auto pb-2" style={{ height: 140 }}>
        {data.map((d, i) => (
          <div key={d.date} className="flex flex-col items-center gap-[2px] shrink-0">
            <div className="flex items-end gap-[2px]" style={{ height: 120 }}>
              <div
                className="w-2 rounded-t bg-[#6366f1] transition-all"
                style={{ height: `${(d.inbound / max) * 100}%`, minHeight: d.inbound > 0 ? 2 : 0 }}
              />
              <div
                className="w-2 rounded-t bg-[#34c759] transition-all"
                style={{ height: `${(d.outbound / max) * 100}%`, minHeight: d.outbound > 0 ? 2 : 0 }}
              />
            </div>
            {i % 5 === 0 && (
              <span className="text-[9px] text-muted-foreground whitespace-nowrap">
                {d.date.slice(5)}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ConversationBreakdown({ stats }: { stats: ConversationStats }) {
  const statuses = ["open", "bot_active", "needs_human", "closed"] as const;
  const total = stats.total || 1;

  if (stats.total === 0) {
    return (
      <p className="text-[13px] text-muted-foreground text-center py-8">
        No data for this period
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {statuses.map((key) => {
        const count = stats[key];
        const pct = (count / total) * 100;
        return (
          <div key={key}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[13px] text-[rgba(0,0,0,0.65)]">
                {STATUS_LABELS[key]}
              </span>
              <span className="text-[13px] font-medium text-[#1d1d1f]">{count}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[rgba(0,0,0,0.06)]">
              <div
                className={`h-1.5 rounded-full transition-all ${STATUS_COLORS[key]}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TopAgentsTable({ agents }: { agents: AgentStats[] }) {
  if (agents.length === 0) {
    return (
      <p className="text-[13px] text-muted-foreground text-center py-8">
        No agents configured
      </p>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between py-2 border-b border-[rgba(0,0,0,0.06)]">
        <span className="type-micro text-muted-foreground flex-1">Agent</span>
        <span className="type-micro text-muted-foreground w-24 text-right">Conversations</span>
        <span className="type-micro text-muted-foreground w-24 text-right">Avg response</span>
      </div>
      {agents.map((agent) => (
        <div
          key={agent.agent_id}
          className="flex items-center justify-between py-3 border-b border-[rgba(0,0,0,0.04)] last:border-0"
        >
          <span className="text-[14px] text-[#1d1d1f] flex-1 truncate">{agent.name}</span>
          <span className="text-[14px] text-[rgba(0,0,0,0.65)] w-24 text-right">
            {agent.conversations}
          </span>
          <span className="text-[14px] text-[rgba(0,0,0,0.65)] w-24 text-right">
            {formatResponseTime(agent.avg_response_ms)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function UsagePage() {
  const [days, setDays] = useState(30);

  const { data: workspaces, isLoading: wsLoading } = useWorkspaces();
  const workspace = workspaces?.[0] ?? null;

  const {
    data: dashboard,
    isLoading: dashLoading,
    isError,
    refetch,
  } = useAnalyticsDashboard(workspace?.id, days);

  const isLoading = wsLoading || (!!workspace && dashLoading);

  const periodSelector = (
    <select
      value={days}
      onChange={(e) => setDays(Number(e.target.value))}
      className="h-8 rounded-lg border border-[rgba(0,0,0,0.12)] bg-white px-3 text-[13px] text-[#1d1d1f] focus:outline-none focus:ring-2 focus:ring-[#6366f1]/40"
    >
      {PERIOD_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );

  if (!wsLoading && !workspace) {
    return (
      <div>
        <PageHeader
          title="Usage"
          description="Monitor your message volume, conversations, and agent performance."
        />
        <EmptyState
          icon={BarChart3}
          title="No workspace"
          description="Create a workspace first to view analytics."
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
        title="Usage"
        description="Monitor your message volume, conversations, and agent performance."
        actions={periodSelector}
      />

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {isLoading ? (
          <>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="dashboard-panel p-6 space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-7 w-24" />
              </div>
            ))}
          </>
        ) : isError ? null : (
          <>
            <StatCard
              label="Total Messages"
              value={dashboard?.summary.total_messages ?? 0}
              sub={`Last ${days} days`}
            />
            <StatCard
              label="Conversations"
              value={dashboard?.summary.total_conversations ?? 0}
            />
            <StatCard
              label="Active Contacts"
              value={dashboard?.summary.active_contacts ?? 0}
              sub={`Last ${days} days`}
            />
            <StatCard
              label="Resolution Rate"
              value={formatRate(dashboard?.summary.resolution_rate ?? null)}
            />
          </>
        )}
      </div>

      {isError && (
        <ErrorState
          title="Failed to load analytics"
          description="Could not retrieve dashboard data. Please try again."
          onRetry={() => void refetch()}
        />
      )}

      {!isLoading && !isError && (
        <>
          {/* Message volume chart */}
          <div className="dashboard-panel p-6 mb-6">
            <p className="text-[15px] font-semibold text-[#1d1d1f] mb-4">
              Message Volume
            </p>
            <MessageVolumeChart data={dashboard?.message_volume ?? []} />
          </div>

          {/* Bottom row */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Conversation breakdown */}
            <div className="dashboard-panel p-6">
              <p className="text-[15px] font-semibold text-[#1d1d1f] mb-4">
                Conversation Status
              </p>
              {dashboard?.conversation_stats ? (
                <ConversationBreakdown stats={dashboard.conversation_stats} />
              ) : (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-4 w-full" />
                  ))}
                </div>
              )}
            </div>

            {/* Top agents */}
            <div className="dashboard-panel p-6">
              <p className="text-[15px] font-semibold text-[#1d1d1f] mb-4">
                Agents
              </p>
              {dashboard?.top_agents ? (
                <TopAgentsTable agents={dashboard.top_agents} />
              ) : (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-8 w-full" />
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
