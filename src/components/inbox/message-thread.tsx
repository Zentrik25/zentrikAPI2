"use client";

import { useEffect, useRef } from "react";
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

  return (
    <div className="flex flex-col h-full overflow-hidden">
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
