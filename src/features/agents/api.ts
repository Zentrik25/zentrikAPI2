import { apiClient } from "@/lib/api/client";
import type { Agent, CreateAgentInput, UpdateAgentInput } from "./types";

export const agentsApi = {
  create: (input: CreateAgentInput) =>
    apiClient.post<{ agent: Agent }>("/api/v1/agents", input),

  list: (workspaceId: string) =>
    apiClient.get<{ items: Agent[] }>(
      `/api/v1/agents?workspace_id=${encodeURIComponent(workspaceId)}`,
    ),

  get: (workspaceId: string, agentId: string) =>
    apiClient.get<{ agent: Agent }>(
      `/api/v1/agents/${agentId}?workspace_id=${encodeURIComponent(workspaceId)}`,
    ),

  update: (workspaceId: string, agentId: string, input: UpdateAgentInput) =>
    apiClient.patch<{ agent: Agent }>(
      `/api/v1/agents/${agentId}?workspace_id=${encodeURIComponent(workspaceId)}`,
      input,
    ),

  delete: (workspaceId: string, agentId: string) =>
    apiClient.delete<{ agent: Agent }>(
      `/api/v1/agents/${agentId}?workspace_id=${encodeURIComponent(workspaceId)}`,
    ),
};
