"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { agentsApi } from "../api";
import type { GuardrailLogList, GuardrailTestInput, GuardrailTestResult } from "../types";

export function useGuardrailLogs(
  workspaceId: string | null | undefined,
  agentId: string | null | undefined,
  page: number,
  action?: string,
) {
  return useQuery({
    queryKey: ["guardrail-logs", workspaceId, agentId ?? "all", page, action],
    queryFn: async (): Promise<GuardrailLogList> => {
      if (agentId) {
        return agentsApi.getGuardrailLogs(workspaceId!, agentId, page, action);
      }
      return agentsApi.getTenantGuardrailLogs(workspaceId!, page, action);
    },
    enabled: !!workspaceId,
  });
}

export function useTestGuardrail(
  workspaceId: string | null | undefined,
  agentId: string | null | undefined,
) {
  return useMutation({
    mutationFn: (input: GuardrailTestInput): Promise<{ result: GuardrailTestResult }> =>
      agentsApi.testGuardrail(workspaceId!, agentId!, input),
    onError: () => toast.error("Guardrail test failed"),
  });
}
