"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { onboardingApi, storeStateToken } from "../api";
import type {
  CallbackRequest,
  OnboardingStatusSession,
} from "../types";
import { NON_TERMINAL_STATES } from "../types";

export function useStartOnboarding() {
  return useMutation({
    mutationFn: onboardingApi.start,
    onSuccess: (data, variables) => {
      if (data.session?.state_token) {
        storeStateToken(variables.workspace_id, data.session.state_token);
      }
    },
    onError: () => {
      toast.error("Failed to start WhatsApp setup");
    },
  });
}

export function useOnboardingCallback() {
  return useMutation({
    mutationFn: (input: CallbackRequest) => onboardingApi.callback(input),
    onError: () => {
      toast.error("Failed to complete Meta connection");
    },
  });
}

export function useOnboardingStatus(workspaceId: string, enabled: boolean) {
  return useQuery<OnboardingStatusSession | null>({
    queryKey: ["onboarding", "status", workspaceId],
    queryFn: async () => {
      try {
        const data = await onboardingApi.status(workspaceId);
        return data.session ?? null;
      } catch {
        return null;
      }
    },
    enabled: !!workspaceId && enabled,
    refetchInterval: (query) => {
      const state = query.state.data?.state;
      if (!state || !NON_TERMINAL_STATES.has(state)) {
        return false;
      }
      return 2500;
    },
  });
}
