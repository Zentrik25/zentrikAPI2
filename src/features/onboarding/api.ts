import { apiClient } from "@/lib/api/client";
import type {
  CallbackRequest,
  CallbackResponse,
  StartOnboardingRequest,
  StartOnboardingResponse,
  StatusResponse,
} from "./types";

const STATE_TOKEN_PREFIX = "onboarding.state_token.";

export function storeStateToken(workspaceId: string, token: string) {
  try {
    localStorage.setItem(`${STATE_TOKEN_PREFIX}${workspaceId}`, token);
  } catch {
    // ignore
  }
}

export function getStoredStateToken(workspaceId: string): string | null {
  try {
    return localStorage.getItem(`${STATE_TOKEN_PREFIX}${workspaceId}`);
  } catch {
    return null;
  }
}

export function clearStateToken(workspaceId: string) {
  try {
    localStorage.removeItem(`${STATE_TOKEN_PREFIX}${workspaceId}`);
  } catch {
    // ignore
  }
}

export const onboardingApi = {
  start: (body: StartOnboardingRequest) =>
    apiClient.post<StartOnboardingResponse>("/api/v1/onboarding/start", body),

  callback: (body: CallbackRequest) =>
    apiClient.post<CallbackResponse>("/api/v1/onboarding/callback", body),

  status: (workspaceId: string) =>
    apiClient.get<StatusResponse>(
      `/api/v1/onboarding/status?workspace_id=${encodeURIComponent(workspaceId)}`,
    ),
};
