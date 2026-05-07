"use client";

import { cn } from "@/lib/cn";
import { ZapOff } from "lucide-react";
import type { Conversation, ConversationStatus } from "@/features/inbox/types";
import { CONVERSATION_STATUS_LABELS } from "@/features/inbox/types";

function formatRelative(date: string | null): string {
  if (!date) return "";
  const diff = Date.now() - new Date(date).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

const STATUS_DOT: Record<ConversationStatus, string> = {
  open: "bg-amber-400",
  bot_active: "bg-indigo-500",
  needs_human: "bg-red-500",
  closed: "bg-[rgba(0,0,0,0.25)]",
};

interface ConversationRowProps {
  conversation: Conversation;
  isSelected: boolean;
  onClick: () => void;
}

export function ConversationRow({ conversation, isSelected, onClick }: ConversationRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full text-left px-4 py-3 flex flex-col gap-1 transition-colors hover:bg-[rgba(0,0,0,0.03)] border-b border-[rgba(0,0,0,0.06)] last:border-b-0",
        isSelected && "bg-[#6366f1]/[0.06] border-l-2 border-l-[#6366f1]",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-[#1d1d1f] truncate">
          {conversation.customer_phone}
        </span>
        <span className="text-[11px] text-muted-foreground shrink-0">
          {formatRelative(conversation.last_message_at)}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1.5 shrink-0">
          <span className={cn("inline-block h-1.5 w-1.5 rounded-full", STATUS_DOT[conversation.status])} />
          <span className="text-[11px] text-muted-foreground">
            {CONVERSATION_STATUS_LABELS[conversation.status]}
          </span>
        </span>
        {conversation.bot_paused && (
          <ZapOff className="h-3 w-3 text-muted-foreground shrink-0" />
        )}
      </div>

      {conversation.last_message_preview && (
        <p className="text-[13px] text-muted-foreground line-clamp-1">
          {conversation.last_message_preview}
        </p>
      )}
    </button>
  );
}
