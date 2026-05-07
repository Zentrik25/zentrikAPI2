"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createExample,
  deleteExample,
  fetchExample,
  fetchExamples,
  updateExample,
} from "../api";
import type { CreateExampleInput } from "../types";

export function useExamples() {
  return useQuery({
    queryKey: ["examples"],
    queryFn: fetchExamples,
  });
}

export function useExample(id: string) {
  return useQuery({
    queryKey: ["examples", id],
    queryFn: () => fetchExample(id),
    enabled: !!id,
  });
}

export function useCreateExample() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateExampleInput) => createExample(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["examples"] });
      toast.success("Example created");
    },
  });
}

export function useUpdateExample() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      ...input
    }: { id: string } & Partial<CreateExampleInput>) =>
      updateExample(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["examples"] });
      toast.success("Example updated");
    },
  });
}

export function useDeleteExample() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteExample(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["examples"] });
      toast.success("Example deleted");
    },
  });
}
