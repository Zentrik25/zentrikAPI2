"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { knowledgeApi } from "../api";
import type {
  CreateKnowledgeInput,
  KnowledgeEntry,
  UpdateKnowledgeInput,
} from "../types";

export function useKnowledgeList(
  workspaceId: string | null | undefined,
  params?: { knowledge_type?: string; limit?: number; offset?: number },
) {
  return useQuery({
    queryKey: ["knowledge", workspaceId, params],
    queryFn: async () => {
      const result = await knowledgeApi.list(workspaceId!, params);
      return result;
    },
    enabled: !!workspaceId,
  });
}

export function useKnowledgeEntry(
  workspaceId: string | null | undefined,
  knowledgeId: string | null | undefined,
) {
  return useQuery({
    queryKey: ["knowledge", workspaceId, knowledgeId],
    queryFn: async (): Promise<KnowledgeEntry> => {
      const result = await knowledgeApi.get(workspaceId!, knowledgeId!);
      return result.knowledge;
    },
    enabled: !!workspaceId && !!knowledgeId,
  });
}

export function useCreateKnowledge(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<CreateKnowledgeInput, "workspace_id">) =>
      knowledgeApi.create({ ...input, workspace_id: workspaceId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["knowledge", workspaceId] });
      toast.success("Knowledge entry created");
    },
    onError: () => toast.error("Failed to create knowledge entry"),
  });
}

export function useUpdateKnowledge(workspaceId: string, knowledgeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateKnowledgeInput) =>
      knowledgeApi.update(workspaceId, knowledgeId, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["knowledge", workspaceId] });
      queryClient.setQueryData(
        ["knowledge", workspaceId, knowledgeId],
        data.knowledge,
      );
      toast.success("Knowledge entry saved");
    },
    onError: () => toast.error("Failed to save knowledge entry"),
  });
}

export function useDeleteKnowledge(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (knowledgeId: string) =>
      knowledgeApi.delete(workspaceId, knowledgeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["knowledge", workspaceId] });
      toast.success("Knowledge entry deleted");
    },
    onError: () => toast.error("Failed to delete knowledge entry"),
  });
}
