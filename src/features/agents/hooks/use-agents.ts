"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { agentsApi } from "../api";
import type { Agent, CreateAgentInput, UpdateAgentInput } from "../types";

export function useAgents(workspaceId: string | null | undefined) {
  return useQuery({
    queryKey: ["agents", workspaceId],
    queryFn: async (): Promise<Agent[]> => {
      const result = await agentsApi.list(workspaceId!);
      return result.items ?? [];
    },
    enabled: !!workspaceId,
  });
}

export function useAgent(workspaceId: string | null | undefined, agentId: string | null | undefined) {
  return useQuery({
    queryKey: ["agents", workspaceId, agentId],
    queryFn: async (): Promise<Agent> => {
      const result = await agentsApi.get(workspaceId!, agentId!);
      return result.agent;
    },
    enabled: !!workspaceId && !!agentId,
  });
}

export function useCreateAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAgentInput) => agentsApi.create(input),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["agents", variables.workspace_id] });
      toast.success("Agent created");
    },
    onError: () => toast.error("Failed to create agent"),
  });
}

export function useUpdateAgent(workspaceId: string, agentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateAgentInput) =>
      agentsApi.update(workspaceId, agentId, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["agents", workspaceId] });
      queryClient.setQueryData(["agents", workspaceId, agentId], data.agent);
      toast.success("Agent saved");
    },
    onError: () => toast.error("Failed to save agent"),
  });
}

export function useDeleteAgent(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (agentId: string) => agentsApi.delete(workspaceId, agentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agents", workspaceId] });
      toast.success("Agent deleted");
    },
    onError: () => toast.error("Failed to delete agent"),
  });
}
