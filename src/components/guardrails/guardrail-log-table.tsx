"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import type { GuardrailLog } from "@/features/agents/types";

const ACTION_CONFIG: Record<string, { label: string; className: string }> = {
  send_reply: {
    label: "Replied",
    className: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  },
  fallback: {
    label: "Fallback",
    className: "bg-amber-50 text-amber-700 border border-amber-200",
  },
  handoff: {
    label: "Handoff",
    className: "bg-blue-50 text-blue-700 border border-blue-200",
  },
  ignore: {
    label: "Ignored",
    className: "bg-gray-100 text-gray-600 border border-gray-200",
  },
};

function formatRelativeTime(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function ActionBadge({ action }: { action: string }) {
  const cfg = ACTION_CONFIG[action] ?? {
    label: action,
    className: "bg-gray-100 text-gray-600 border border-gray-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium",
        cfg.className,
      )}
    >
      {cfg.label}
    </span>
  );
}

interface GuardrailLogTableProps {
  logs: GuardrailLog[];
  agentNames?: Record<string, string>;
}

export function GuardrailLogTable({ logs, agentNames = {} }: GuardrailLogTableProps) {
  if (logs.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border py-12 text-center">
        <p className="text-[13px] text-muted-foreground">No logs found for the selected filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="border-b border-border bg-[rgba(0,0,0,0.02)]">
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Time</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Agent</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Action</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Message</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Flags / Reason</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {logs.map((log) => (
            <tr key={log.id} className="hover:bg-[rgba(0,0,0,0.015)] transition-colors">
              <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                {log.created_at ? formatRelativeTime(log.created_at) : "—"}
              </td>
              <td className="px-4 py-3 text-muted-foreground max-w-[120px] truncate">
                {log.agent_id ? (agentNames[log.agent_id] ?? log.agent_id.slice(0, 8) + "…") : "—"}
              </td>
              <td className="px-4 py-3">
                <ActionBadge action={log.action} />
              </td>
              <td className="px-4 py-3 max-w-[220px]">
                <span className="truncate block text-foreground">
                  {log.customer_message_preview ?? "—"}
                </span>
              </td>
              <td className="px-4 py-3 max-w-[260px]">
                {log.flags.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {log.flags.map((f) => (
                      <span
                        key={f}
                        className="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-gray-600"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-muted-foreground">{log.reason ?? "—"}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function GuardrailLogTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div className="border-b border-border bg-[rgba(0,0,0,0.02)] px-4 py-3">
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-4 px-4 py-3">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-32" />
          </div>
        ))}
      </div>
    </div>
  );
}
