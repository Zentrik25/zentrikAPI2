"use client";

import { cn } from "@/lib/cn";
import { Check, CheckCheck, Clock, X } from "lucide-react";
import type { Message, MessageStatus } from "@/features/inbox/types";

const TYPE_PLACEHOLDER: Record<string, string> = {
  image: "[Image]",
  audio: "[Audio]",
  video: "[Video]",
  document: "[Document]",
  location: "[Location]",
  interactive: "[Interactive]",
  unknown: "[Unknown]",
};

function StatusIcon({ status }: { status: MessageStatus }) {
  if (status === "queued") return <Clock className="h-3 w-3" />;
  if (status === "sent") return <Check className="h-3 w-3" />;
  if (status === "delivered") return <CheckCheck className="h-3 w-3" />;
  if (status === "read") return <CheckCheck className="h-3 w-3 text-blue-400" />;
  if (status === "failed") return <X className="h-3 w-3 text-red-500" />;
  return null;
}

function formatTime(date: string | null): string {
  if (!date) return "";
  return new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isOutbound = message.direction === "outbound";
  const isText = message.message_type === "text";
  const content = isText
    ? message.text_body
    : TYPE_PLACEHOLDER[message.message_type] ?? "[Message]";

  return (
    <div className={cn("flex", isOutbound ? "justify-end" : "justify-start")}>
      <div className="max-w-[70%] flex flex-col gap-1">
        <div
          className={cn(
            "px-3.5 py-2 text-[14px] leading-[1.5]",
            isOutbound
              ? "bg-[#6366f1] text-white rounded-[18px_18px_4px_18px]"
              : "bg-[rgba(0,0,0,0.04)] text-[#1d1d1f] rounded-[18px_18px_18px_4px]",
            !isText && "italic",
          )}
        >
          {content}
        </div>
        <div
          className={cn(
            "flex items-center gap-1 text-[11px] text-muted-foreground",
            isOutbound ? "justify-end" : "justify-start",
          )}
        >
          <span>{formatTime(message.created_at)}</span>
          {isOutbound && <StatusIcon status={message.status} />}
        </div>
      </div>
    </div>
  );
}
