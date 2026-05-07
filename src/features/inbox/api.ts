import { apiClient } from "@/lib/api/client";
import type { Conversation, ConversationStatus, Message } from "./types";

interface ConversationListResult {
  items: Conversation[];
  meta: { total: number; limit: number; offset: number };
}
interface MessageListResult {
  items: Message[];
  meta: { total: number; limit: number; offset: number };
}

export const inboxApi = {
  listConversations: (workspaceId: string, params?: { status?: ConversationStatus; limit?: number; offset?: number }) => {
    const qs = new URLSearchParams({ workspace_id: workspaceId });
    if (params?.status) qs.set("status", params.status);
    if (params?.limit != null) qs.set("limit", String(params.limit));
    if (params?.offset != null) qs.set("offset", String(params.offset));
    return apiClient.get<ConversationListResult>(`/api/v1/inbox/conversations?${qs}`);
  },
  getConversation: (workspaceId: string, conversationId: string) =>
    apiClient.get<{ conversation: Conversation }>(
      `/api/v1/inbox/conversations/${conversationId}?workspace_id=${encodeURIComponent(workspaceId)}`
    ),
  listMessages: (workspaceId: string, conversationId: string, params?: { limit?: number; offset?: number }) => {
    const qs = new URLSearchParams({ workspace_id: workspaceId });
    if (params?.limit != null) qs.set("limit", String(params.limit));
    if (params?.offset != null) qs.set("offset", String(params.offset));
    return apiClient.get<MessageListResult>(
      `/api/v1/inbox/conversations/${conversationId}/messages?${qs}`
    );
  },
  updateStatus: (workspaceId: string, conversationId: string, status: ConversationStatus) =>
    apiClient.patch<{ conversation: Conversation }>(
      `/api/v1/inbox/conversations/${conversationId}/status?workspace_id=${encodeURIComponent(workspaceId)}`,
      { status }
    ),
  setBotPaused: (workspaceId: string, conversationId: string, bot_paused: boolean) =>
    apiClient.patch<{ conversation: Conversation }>(
      `/api/v1/inbox/conversations/${conversationId}/bot-paused?workspace_id=${encodeURIComponent(workspaceId)}`,
      { bot_paused }
    ),
};
