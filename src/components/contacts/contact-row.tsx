"use client";

import { cn } from "@/lib/cn";
import {
  INTENT_COLORS,
  INTENT_LABELS,
  type CustomerProfile,
} from "@/features/contacts/types";
import Link from "next/link";

function formatRelative(iso: string | null): string {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

interface ContactRowProps {
  contact: CustomerProfile;
  workspaceId: string;
}

export function ContactRow({ contact, workspaceId }: ContactRowProps) {
  const displayName = contact.display_name ?? contact.phone;

  return (
    <tr className="border-b border-[rgba(0,0,0,0.06)] hover:bg-[rgba(0,0,0,0.02)] transition-colors">
      <td className="py-3 px-4 text-[13px] font-medium text-[#1d1d1f]">
        {displayName}
      </td>
      <td className="py-3 px-4 text-[13px] text-muted-foreground font-mono">
        {contact.phone}
      </td>
      <td className="py-3 px-4">
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
            INTENT_COLORS[contact.last_intent],
          )}
        >
          {INTENT_LABELS[contact.last_intent]}
        </span>
      </td>
      <td className="py-3 px-4 text-[13px] text-muted-foreground text-center">
        {contact.total_conversations}
      </td>
      <td className="py-3 px-4 text-[13px] text-muted-foreground">
        {formatRelative(contact.last_seen_at)}
      </td>
      <td className="py-3 px-4 text-right">
        <Link
          href={`/dashboard/contacts/${contact.id}?workspace_id=${workspaceId}`}
          className="text-[13px] text-[#6366f1] hover:underline"
        >
          View →
        </Link>
      </td>
    </tr>
  );
}

export function ContactRowSkeleton() {
  return (
    <tr className="border-b border-[rgba(0,0,0,0.06)] animate-pulse">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <td key={i} className="py-3 px-4">
          <div className="h-4 rounded bg-[rgba(0,0,0,0.06)]" style={{ width: `${50 + i * 8}%` }} />
        </td>
      ))}
    </tr>
  );
}
