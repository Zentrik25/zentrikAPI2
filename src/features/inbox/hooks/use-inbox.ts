"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { inboxApi } from "../api";
import type { Conversation, ConversationStatus, Message } from "../types";

export function useConversations(
  workspaceId: string | null | undefined,
  statusFilter?: ConversationStatus,
) {
  return useQuery({
    queryKey: ["inbox", workspaceId, statusFilter],
    queryFn: async (): Promise<Conversation[]> => {
      const result = await inboxApi.listConversations(workspaceId!, {
        status: statusFilter,
      });
      return result.items ?? [];
    },
    enabled: !!workspaceId,
    refetchInterval: 15_000,
  });
}

export function useConversation(
  workspaceId: string | null | undefined,
  conversationId: string | null | undefined,
) {
  return useQuery({
    queryKey: ["inbox", workspaceId, "conversation", conversationId],
    queryFn: async (): Promise<Conversation> => {
      const result = await inboxApi.getConversation(workspaceId!, conversationId!);
      return result.conversation;
    },
    enabled: !!workspaceId && !!conversationId,
  });
}

export function useMessages(
  workspaceId: string | null | undefined,
  conversationId: string | null | undefined,
) {
  return useQuery({
    queryKey: ["inbox", workspaceId, "messages", conversationId],
    queryFn: async (): Promise<Message[]> => {
      const result = await inboxApi.listMessages(workspaceId!, conversationId!);
      return result.items ?? [];
    },
    enabled: !!workspaceId && !!conversationId,
    refetchInterval: 10_000,
  });
}

export function useUpdateConversationStatus(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ conversationId, status }: { conversationId: string; status: ConversationStatus }) =>
      inboxApi.updateStatus(workspaceId, conversationId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inbox", workspaceId] });
      toast.success("Status updated");
    },
    onError: () => toast.error("Failed to update status"),
  });
}

export function useSetBotPaused(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ conversationId, bot_paused }: { conversationId: string; bot_paused: boolean }) =>
      inboxApi.setBotPaused(workspaceId, conversationId, bot_paused),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["inbox", workspaceId] });
      toast.success(variables.bot_paused ? "Bot paused" : "Bot resumed");
    },
    onError: () => toast.error("Failed to update bot state"),
  });
}
