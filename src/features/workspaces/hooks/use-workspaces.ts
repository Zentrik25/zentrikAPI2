"use client";

import { isApiClientError } from "@/lib/api/errors";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { workspacesApi } from "../api";
import type { CreateWorkspaceInput, UpdateWorkspaceInput, Workspace } from "../types";

export function useWorkspaces() {
  return useQuery({
    queryKey: ["workspaces"],
    queryFn: async (): Promise<Workspace[]> => {
      try {
        const result = await workspacesApi.listMy();
        if (Array.isArray(result)) return result;
        // Backend may wrap the list in an object (e.g. { workspaces: [...] } or { results: [...] })
        const obj = result as Record<string, unknown>;
        const nested = obj.workspaces ?? obj.results ?? obj.items ?? obj.data;
        return Array.isArray(nested) ? (nested as Workspace[]) : [];
      } catch (error) {
        if (isApiClientError(error) && error.status === 404) {
          return [];
        }
        throw error;
      }
    },
  });
}

export function useWorkspace(id: string) {
  return useQuery({
    queryKey: ["workspaces", id],
    queryFn: async (): Promise<Workspace> => {
      const result = await workspacesApi.get(id);
      const obj = result as unknown as Record<string, unknown>;
      return (obj.workspace ?? result) as Workspace;
    },
    enabled: !!id,
  });
}

export function useCreateWorkspace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateWorkspaceInput) => workspacesApi.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      toast.success("Workspace created");
    },
  });
}

export function useUpdateWorkspace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...input }: { id: string } & UpdateWorkspaceInput) =>
      workspacesApi.update(id, input),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      queryClient.invalidateQueries({ queryKey: ["workspaces", variables.id] });
      toast.success("Workspace updated");
    },
  });
}

export function useDeleteWorkspace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, confirmName }: { id: string; confirmName: string }) =>
      workspacesApi.delete(id, confirmName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      toast.success("Workspace deleted");
    },
  });
}

export function useWorkspaceMembers(workspaceId: string) {
  return useQuery({
    queryKey: ["workspaces", workspaceId, "members"],
    queryFn: () => workspacesApi.listMembers(workspaceId),
    enabled: !!workspaceId,
  });
}
