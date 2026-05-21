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

const AVATAR_COLORS = [
  "bg-violet-500", "bg-blue-500", "bg-emerald-500",
  "bg-orange-500", "bg-pink-500", "bg-teal-500",
];

function avatarColor(seed: string): string {
  let n = 0;
  for (let i = 0; i < seed.length; i++) n += seed.charCodeAt(i);
  return AVATAR_COLORS[n % AVATAR_COLORS.length];
}

function avatarInitial(name: string | null, phone: string): string {
  if (name) return name.charAt(0).toUpperCase();
  return phone.replace(/\D/g, "").charAt(0) || "?";
}

interface ConversationRowProps {
  conversation: Conversation;
  isSelected: boolean;
  onClick: () => void;
}

export function ConversationRow({ conversation, isSelected, onClick }: ConversationRowProps) {
  const displayName = conversation.customer_name ?? conversation.customer_phone;
  const seed = conversation.customer_name ?? conversation.customer_phone;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full text-left px-4 py-3 flex items-start gap-3 transition-colors hover:bg-[rgba(0,0,0,0.03)] border-b border-[rgba(0,0,0,0.06)] last:border-b-0",
        isSelected && "bg-[#6366f1]/[0.06] border-l-2 border-l-[#6366f1]",
      )}
    >
      <div className="shrink-0">
        {conversation.customer_avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={conversation.customer_avatar_url}
            alt={displayName}
            className="h-[38px] w-[38px] rounded-full object-cover"
          />
        ) : (
          <div className={cn("h-[38px] w-[38px] rounded-full flex items-center justify-center text-white text-[14px] font-semibold", avatarColor(seed))}>
            {avatarInitial(conversation.customer_name, conversation.customer_phone)}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-medium text-[#1d1d1f] truncate">
            {displayName}
          </span>
          <span className="text-[11px] text-muted-foreground shrink-0">
            {formatRelative(conversation.last_message_at)}
          </span>
        </div>

        {conversation.customer_name && (
          <p className="text-[11px] text-muted-foreground truncate -mt-0.5">
            {conversation.customer_phone}
          </p>
        )}

        <div className="flex items-center gap-2 mt-0.5">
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
          <p className="text-[12px] text-muted-foreground line-clamp-1 mt-0.5">
            {conversation.last_message_preview}
          </p>
        )}
      </div>
    </button>
  );
}
