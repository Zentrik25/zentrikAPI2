// --- Onboarding state machine ---
export const OnboardingState = {
  DRAFT: "draft",
  STARTED: "started",
  META_CONNECTED: "meta_connected",
  NUMBER_LINKED: "number_linked",
  WEBHOOK_SUBSCRIBED: "webhook_subscribed",
  COMPLETED: "completed",
  FAILED: "failed",
} as const;

export type OnboardingState =
  (typeof OnboardingState)[keyof typeof OnboardingState];

export const TERMINAL_STATES = new Set<string>([
  OnboardingState.COMPLETED,
  OnboardingState.FAILED,
]);

export const NON_TERMINAL_STATES = new Set<string>([
  OnboardingState.DRAFT,
  OnboardingState.STARTED,
  OnboardingState.META_CONNECTED,
  OnboardingState.NUMBER_LINKED,
  OnboardingState.WEBHOOK_SUBSCRIBED,
]);

// --- API request/response types ---

export interface StartOnboardingRequest {
  workspace_id: string;
  redirect_uri?: string;
}

export interface CallbackRequest {
  state_token: string;
  code: string;
  redirect_uri: string;
}

// Full session (returned by /start and /callback — includes state_token)
export interface OnboardingSession {
  id: string;
  workspace_id: string;
  state: OnboardingState;
  state_token: string;
  expires_at: string;
  waba_id: string | null;
  business_id: string | null;
  phone_number_id: string | null;
  error_code: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

// Session without state_token (returned by /status)
export interface OnboardingStatusSession {
  id: string;
  workspace_id: string;
  state: OnboardingState;
  waba_id: string | null;
  business_id: string | null;
  phone_number_id: string | null;
  error_code: string | null;
  error_message: string | null;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

export interface StartOnboardingResponse {
  session: OnboardingSession;
  meta_oauth_url: string | null;
}

export interface CallbackResponse {
  session: OnboardingSession;
}

export interface StatusResponse {
  session: OnboardingStatusSession;
}

// --- Steps ---
export const ONBOARDING_STEPS = [
  { key: "workspace", label: "Workspace", number: 1 },
  { key: "whatsapp", label: "WhatsApp", number: 2 },
  { key: "agent", label: "AI Agent", number: 3 },
  { key: "knowledge", label: "Knowledge", number: 4 },
  { key: "test", label: "Test Bot", number: 5 },
  { key: "golive", label: "Go Live", number: 6 },
] as const;

export type OnboardingStepKey = (typeof ONBOARDING_STEPS)[number]["key"];
