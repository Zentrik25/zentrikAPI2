"use client";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import {
  PROVIDER_LABELS,
  type Agent,
  type AgentStatus,
} from "@/features/agents/types";
import { ArrowRight, Bot, Zap, ZapOff } from "lucide-react";
import Link from "next/link";

function StatusBadge({ status }: { status: AgentStatus }) {
  const map: Record<AgentStatus, { label: string; dot: string }> = {
    active: { label: "Active", dot: "bg-[#34c759]" },
    disabled: { label: "Disabled", dot: "bg-[rgba(0,0,0,0.48)]" },
  };
  const { label, dot } = map[status];
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("inline-block h-2 w-2 rounded-full", dot)} />
      <span className="text-[12px] text-muted-foreground">{label}</span>
    </span>
  );
}

interface AgentCardProps {
  agent: Agent;
  workspaceId: string;
}

export function AgentCard({ agent, workspaceId }: AgentCardProps) {
  return (
    <Card className="group transition-shadow hover:shadow-lg">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#6366f1]/[0.08]">
              <Bot className="h-4 w-4 text-[#6366f1]" />
            </div>
            <div className="min-w-0">
              <CardTitle className="truncate">{agent.name}</CardTitle>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                {PROVIDER_LABELS[agent.provider]} · {agent.model}
              </p>
            </div>
          </div>
          <StatusBadge status={agent.status} />
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-2">
          {agent.business_description && (
            <p className="line-clamp-2 text-[13px] text-muted-foreground">
              {agent.business_description}
            </p>
          )}
          <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            {agent.auto_reply_enabled ? (
              <>
                <Zap className="h-3.5 w-3.5 text-[#34c759]" />
                <span>Auto-reply on</span>
              </>
            ) : (
              <>
                <ZapOff className="h-3.5 w-3.5" />
                <span>Auto-reply off</span>
              </>
            )}
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <Button variant="ghost" size="sm" className="ml-auto" asChild>
          <Link href={`/dashboard/agents/${agent.id}?workspace_id=${workspaceId}`}>
            Configure
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

export function AgentCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Skeleton className="h-9 w-9 rounded-lg" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="mt-1 h-3.5 w-24" />
            </div>
          </div>
          <Skeleton className="h-4 w-16 rounded-full" />
        </div>
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-20" />
      </CardContent>
      <CardFooter>
        <Skeleton className="ml-auto h-8 w-24" />
      </CardFooter>
    </Card>
  );
}
