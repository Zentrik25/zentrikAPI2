"use client";

import { Bot, BookOpen, LayoutDashboard, MessageCircle, Smartphone, Zap, ZapOff } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { useWhatsAppConfig } from "@/features/channels/whatsapp/hooks/use-whatsapp-config";
import { useConversations } from "@/features/inbox/hooks/use-inbox";
import { useAgents } from "@/features/agents/hooks/use-agents";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import type { ConversationStatus } from "@/features/inbox/types";
import { CONVERSATION_STATUS_LABELS } from "@/features/inbox/types";
import { StatusBanner } from "@/components/dashboard/status-banner";
import { QuickActionCard } from "@/components/dashboard/quick-action-card";

const STATUS_COLORS: Record<ConversationStatus, string> = {
  open: "bg-[#6366f1]/10 text-[#6366f1]",
  bot_active: "bg-[#34c759]/10 text-[#34c759]",
  needs_human: "bg-amber-100 text-amber-600",
  closed: "bg-[rgba(0,0,0,0.06)] text-[rgba(0,0,0,0.4)]",
};

function StatusPill({ status }: { status: ConversationStatus }) {
  return (
    <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0", STATUS_COLORS[status])}>
      {CONVERSATION_STATUS_LABELS[status]}
    </span>
  );
}

export default function DashboardPage() {
  const { data: workspaces, isLoading: wsLoading } = useWorkspaces();
  const workspace = workspaces?.[0] ?? null;

  const { data: conversations = [], isLoading: convsLoading } = useConversations(workspace?.id);
  const { data: agents = [], isLoading: agentsLoading } = useAgents(workspace?.id);
  const { data: waConfig, isLoading: waLoading } = useWhatsAppConfig();

  const isLoading = wsLoading || convsLoading || agentsLoading || waLoading;

  if (!wsLoading && !workspace) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Overview of your workspace activity and metrics." />
        <EmptyState
          icon={LayoutDashboard}
          title="Welcome to Zentrik"
          description="Get started by completing onboarding to connect your WhatsApp Business account."
          action={
            <Button size="pill" asChild>
              <Link href="/dashboard/onboarding">Get started</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const needsHumanCount = conversations.filter((c) => c.status === "needs_human").length;
  const openCount = conversations.filter((c) => c.status === "open" || c.status === "bot_active").length;
  const activeAgents = agents.filter((a) => a.status === "active").length;
  const recentConvs = [...conversations]
    .sort((a, b) => {
      const da = a.last_message_at ? new Date(a.last_message_at).getTime() : 0;
      const db = b.last_message_at ? new Date(b.last_message_at).getTime() : 0;
      return db - da;
    })
    .slice(0, 5);

  const kpis = [
    { label: "Open conversations", value: openCount, sub: "active right now" },
    { label: "Need human", value: needsHumanCount, sub: "require attention" },
    { label: "Active agents", value: `${activeAgents} of ${agents.length}`, sub: "auto-reply enabled" },
    {
      label: "WhatsApp",
      value: waConfig?.display_phone_number ?? (waConfig === null ? "Not connected" : "—"),
      sub: waConfig?.status === "active" ? "Connected" : waConfig === null ? "Tap to connect" : "Inactive",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Overview of your workspace activity and metrics." />
      <StatusBanner waConfig={waConfig} needsHumanCount={needsHumanCount} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="dashboard-panel p-5">
            <p className="type-micro text-muted-foreground">{kpi.label}</p>
            {isLoading ? (
              <Skeleton className="mt-2 h-8 w-20" />
            ) : (
              <p className="mt-2 text-[28px] font-semibold text-[#1d1d1f] leading-none">{kpi.value}</p>
            )}
            {kpi.sub && <p className="mt-1 text-[12px] text-muted-foreground">{kpi.sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="dashboard-panel">
          <div className="p-5 border-b border-[rgba(0,0,0,0.06)] flex items-center justify-between">
            <p className="text-[15px] font-semibold text-[#1d1d1f]">Recent conversations</p>
            <Link href="/dashboard/inbox" className="text-[13px] text-[#6366f1] hover:underline">View all</Link>
          </div>
          {isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="px-5 py-3.5 border-b border-[rgba(0,0,0,0.04)]">
                  <Skeleton className="h-12 w-full" />
                </div>
              ))
            : recentConvs.length === 0
            ? <div className="p-8 text-center"><p className="text-[13px] text-muted-foreground">No conversations yet</p></div>
            : recentConvs.map((conv) => (
                <Link key={conv.id} href="/dashboard/inbox" className="flex items-center gap-3 px-5 py-3.5 border-b border-[rgba(0,0,0,0.04)] hover:bg-[rgba(0,0,0,0.02)] transition-colors last:border-0">
                  <div className="h-9 w-9 rounded-full bg-[#6366f1]/10 flex items-center justify-center shrink-0">
                    <span className="text-[13px] font-semibold text-[#6366f1]">{conv.customer_phone.slice(-2)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-medium text-[#1d1d1f] truncate">{conv.customer_phone}</p>
                      <StatusPill status={conv.status} />
                    </div>
                    <p className="text-[12px] text-muted-foreground truncate mt-0.5">{conv.last_message_preview ?? "No messages yet"}</p>
                  </div>
                </Link>
              ))
          }
        </div>

        <div className="dashboard-panel">
          <div className="p-5 border-b border-[rgba(0,0,0,0.06)] flex items-center justify-between">
            <p className="text-[15px] font-semibold text-[#1d1d1f]">Agents</p>
            <Link href="/dashboard/agents" className="text-[13px] text-[#6366f1] hover:underline">Manage</Link>
          </div>
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="px-5 py-3.5 border-b border-[rgba(0,0,0,0.04)]">
                  <Skeleton className="h-10 w-full" />
                </div>
              ))
            : agents.length === 0
            ? <p className="p-8 text-center text-[13px] text-muted-foreground">No agents configured</p>
            : agents.map((agent) => (
                <div key={agent.id} className="flex items-center gap-3 px-5 py-3.5 border-b border-[rgba(0,0,0,0.04)] last:border-0">
                  <span className={cn("h-2 w-2 rounded-full shrink-0", agent.status === "active" ? "bg-[#34c759]" : "bg-[rgba(0,0,0,0.2)]")} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-[#1d1d1f] truncate">{agent.name}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {agent.provider} · {agent.model}{agent.is_default && " · Default"}
                    </p>
                  </div>
                  {agent.auto_reply_enabled
                    ? <Zap className="h-3.5 w-3.5 text-[#6366f1] shrink-0" />
                    : <ZapOff className="h-3.5 w-3.5 text-[rgba(0,0,0,0.25)] shrink-0" />
                  }
                </div>
              ))
          }
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <QuickActionCard icon={MessageCircle} label="Open Inbox" description="View and reply to conversations" href="/dashboard/inbox" />
        <QuickActionCard icon={Bot} label="Manage Agents" description="Configure your AI agents" href="/dashboard/agents" />
        <QuickActionCard icon={BookOpen} label="Add Knowledge" description="Teach your agents about your business" href="/dashboard/knowledge" />
        <QuickActionCard icon={Smartphone} label="WhatsApp Settings" description="Manage your connection" href="/dashboard/whatsapp" />
      </div>
    </div>
  );
}
