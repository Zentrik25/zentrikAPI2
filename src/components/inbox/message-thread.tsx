"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import {
  useMessages,
  useConversation,
  useSetBotPaused,
  useUpdateConversationStatus,
} from "@/features/inbox/hooks/use-inbox";
import { MessageBubble } from "./message-bubble";

const AVATAR_COLORS = [
  "bg-violet-500", "bg-blue-500", "bg-emerald-500",
  "bg-orange-500", "bg-pink-500", "bg-teal-500",
];

function avatarColor(seed: string): string {
  let n = 0;
  for (let i = 0; i < seed.length; i++) n += seed.charCodeAt(i);
  return AVATAR_COLORS[n % AVATAR_COLORS.length];
}

interface MessageThreadProps {
  conversationId: string;
  workspaceId: string;
}

export function MessageThread({ conversationId, workspaceId }: MessageThreadProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  const {
    data: messages,
    isLoading: messagesLoading,
    isError: messagesError,
    refetch: refetchMessages,
  } = useMessages(workspaceId, conversationId);

  const { data: conversation } = useConversation(workspaceId, conversationId);

  const updateStatus = useUpdateConversationStatus(workspaceId);
  const setBotPaused = useSetBotPaused(workspaceId);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const displayName = conversation?.customer_name ?? conversation?.customer_phone ?? "";
  const seed = conversation?.customer_name ?? conversation?.customer_phone ?? "";

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {conversation && (
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[rgba(0,0,0,0.06)] shrink-0">
          {conversation.customer_avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={conversation.customer_avatar_url}
              alt={displayName}
              className="h-10 w-10 rounded-full object-cover shrink-0"
            />
          ) : (
            <div className={cn("h-10 w-10 rounded-full flex items-center justify-center text-white text-[15px] font-semibold shrink-0", avatarColor(seed))}>
              {(conversation.customer_name?.charAt(0) ?? conversation.customer_phone.replace(/\D/g, "").charAt(0) ?? "?").toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-[#1d1d1f] truncate leading-tight">
              {displayName}
            </p>
            {conversation.customer_name && (
              <p className="text-[12px] text-muted-foreground truncate leading-tight">
                {conversation.customer_phone}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messagesLoading && (
          <>
            {[60, 40, 70, 45, 55].map((w, i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}>
                <Skeleton className={`h-10 rounded-[18px]`} style={{ width: `${w}%` }} />
              </div>
            ))}
          </>
        )}

        {!messagesLoading && messagesError && (
          <ErrorState
            title="Failed to load messages"
            description="Could not retrieve messages for this conversation."
            onRetry={() => refetchMessages()}
          />
        )}

        {!messagesLoading && !messagesError && messages && messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        <div ref={bottomRef} />
      </div>

      {conversation && (
        <div className="border-t border-[rgba(0,0,0,0.06)] p-4 flex items-center gap-3 shrink-0">
          {conversation.bot_paused ? (
            <Button
              size="sm"
              variant="outline"
              className="border-green-500 text-green-600 hover:bg-green-50"
              onClick={() =>
                setBotPaused.mutate({ conversationId, bot_paused: false })
              }
              disabled={setBotPaused.isPending}
            >
              Resume Bot
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setBotPaused.mutate({ conversationId, bot_paused: true })
              }
              disabled={setBotPaused.isPending}
            >
              Pause Bot
            </Button>
          )}

          {conversation.status !== "closed" ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                updateStatus.mutate({ conversationId, status: "closed" })
              }
              disabled={updateStatus.isPending}
            >
              Close
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                updateStatus.mutate({ conversationId, status: "open" })
              }
              disabled={updateStatus.isPending}
            >
              Reopen
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
