import { apiClient } from "@/lib/api/client";
import type {
  CreateKnowledgeInput,
  KnowledgeEntry,
  UpdateKnowledgeInput,
} from "./types";

interface KnowledgeListResult {
  items: KnowledgeEntry[];
  meta: { total: number; limit: number; offset: number };
}

export const knowledgeApi = {
  create: (input: CreateKnowledgeInput) =>
    apiClient.post<{ knowledge: KnowledgeEntry }>("/api/v1/knowledge", input),

  list: (workspaceId: string, params?: { knowledge_type?: string; limit?: number; offset?: number }) => {
    const qs = new URLSearchParams({ workspace_id: workspaceId });
    if (params?.knowledge_type) qs.set("knowledge_type", params.knowledge_type);
    if (params?.limit != null) qs.set("limit", String(params.limit));
    if (params?.offset != null) qs.set("offset", String(params.offset));
    return apiClient.get<KnowledgeListResult>(`/api/v1/knowledge?${qs}`);
  },

  get: (workspaceId: string, knowledgeId: string) =>
    apiClient.get<{ knowledge: KnowledgeEntry }>(
      `/api/v1/knowledge/${knowledgeId}?workspace_id=${encodeURIComponent(workspaceId)}`,
    ),

  update: (workspaceId: string, knowledgeId: string, input: UpdateKnowledgeInput) =>
    apiClient.patch<{ knowledge: KnowledgeEntry }>(
      `/api/v1/knowledge/${knowledgeId}?workspace_id=${encodeURIComponent(workspaceId)}`,
      input,
    ),

  delete: (workspaceId: string, knowledgeId: string) =>
    apiClient.delete<{ knowledge: KnowledgeEntry }>(
      `/api/v1/knowledge/${knowledgeId}?workspace_id=${encodeURIComponent(workspaceId)}`,
    ),
};
