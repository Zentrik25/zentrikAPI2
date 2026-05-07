"use client";

import { Button } from "@/components/ui/button";
import { useOnboardingCallback, useOnboardingStatus, useStartOnboarding } from "@/features/onboarding/hooks/use-onboarding";
import type { OnboardingStatusSession } from "@/features/onboarding/types";
import { getStoredStateToken, clearStateToken } from "@/features/onboarding/api";
import { AlertTriangle, CheckCircle2, Loader2, MessageCircle, XCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface StepConnectWhatsAppProps {
  workspaceId: string;
  onComplete: () => void;
}

type OAuthState = "idle" | "starting" | "connecting" | "polling" | "connected" | "failed" | "cancelled";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function StepConnectWhatsApp({ workspaceId, onComplete }: StepConnectWhatsAppProps) {
  const [oauthState, setOAuthState] = useState<OAuthState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [session, setSession] = useState<OnboardingStatusSession | null>(null);
  const popupRef = useRef<Window | null>(null);
  const startMutation = useStartOnboarding();
  const callbackMutation = useOnboardingCallback();

  const isPolling = oauthState === "polling" || oauthState === "connecting";

  const { data: statusData } = useOnboardingStatus(workspaceId, isPolling);

  useEffect(() => {
    if (!statusData) return;
    setSession(statusData);

    if (statusData.state === "completed") {
      setOAuthState("connected");
      clearStateToken(workspaceId);
      onComplete();
    } else if (statusData.state === "failed") {
      setOAuthState("failed");
      setErrorMessage(statusData.error_message || "WhatsApp connection failed");
    }
  }, [statusData, onComplete, workspaceId]);

  // Close popup check
  useEffect(() => {
    if (oauthState !== "connecting") return;

    const timer = setInterval(() => {
      if (popupRef.current?.closed) {
        setOAuthState("cancelled");
        setErrorMessage("Connection was cancelled. Please try again.");
        clearInterval(timer);
      }
    }, 500);

    return () => clearInterval(timer);
  }, [oauthState]);

  const handleCallback = useCallback(
    async (code: string, state: string) => {
      const storedToken = getStoredStateToken(workspaceId);

      // CSRF check — state from Meta must match stored state_token
      if (storedToken && state !== storedToken) {
        setOAuthState("failed");
        setErrorMessage("Security error — state mismatch. Please try again.");
        return;
      }

      setOAuthState("polling");
      try {
        await callbackMutation.mutateAsync({
          state_token: state,
          code,
          redirect_uri: window.location.origin + "/dashboard/onboarding/callback",
        });
      } catch {
        setOAuthState("failed");
        setErrorMessage("Failed to complete Meta connection");
      }
    },
    [callbackMutation, workspaceId],
  );

  // Check for redirect params on mount — handles top-level redirect fallback
  // when the popup was blocked and the callback page bounced here instead.
  useEffect(() => {
    if (oauthState !== "idle") return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const state = params.get("state");
    if (code && state) {
      window.history.replaceState({}, "", window.location.pathname);
      handleCallback(code, state);
    }
  }, [oauthState, handleCallback]);

  async function handleConnect() {
    setOAuthState("starting");
    setErrorMessage(null);

    if (!UUID_RE.test(workspaceId)) {
      setOAuthState("failed");
      setErrorMessage("Invalid workspace — please complete workspace creation first.");
      return;
    }

    const redirectUri = window.location.origin + "/dashboard/onboarding/callback";

    try {
      const result = await startMutation.mutateAsync({
        workspace_id: workspaceId,
        redirect_uri: redirectUri,
      });

      if (!result.meta_oauth_url) {
        throw new Error("No OAuth URL received");
      }

      const popup = window.open(
        result.meta_oauth_url,
        "meta-oauth",
        "width=600,height=700,left=200,top=100",
      );

      if (popup) {
        popupRef.current = popup;
        setOAuthState("connecting");

        const messageHandler = (event: MessageEvent) => {
          if (event.origin !== window.location.origin) return;
          const { code, state } = event.data || {};
          if (code && state) {
            popup.close();
            window.removeEventListener("message", messageHandler);
            handleCallback(code, state);
          }
        };
        window.addEventListener("message", messageHandler);
      } else {
        window.location.href = result.meta_oauth_url;
      }
    } catch (error) {
      setOAuthState("failed");
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to start WhatsApp setup",
      );
    }
  }

  function handleRetry() {
    setOAuthState("idle");
    setErrorMessage(null);
    setSession(null);
    clearStateToken(workspaceId);
  }

  return (
    <div className="dashboard-panel p-6 max-w-lg">
      <h2 className="type-tile-heading mb-1">Connect WhatsApp</h2>
      <p className="type-caption text-muted-foreground mb-6">
        Link your WhatsApp Business account via Meta embedded signup.
      </p>

      {/* Idle state */}
      {oauthState === "idle" && (
        <Button
          onClick={handleConnect}
          size="pill"
          className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white"
        >
          <MessageCircle className="h-4 w-4" />
          Connect WhatsApp
        </Button>
      )}

      {/* Starting */}
      {oauthState === "starting" && (
        <div className="flex items-center gap-3 rounded-lg border border-border px-4 py-3">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span className="type-caption">Starting Meta connection...</span>
        </div>
      )}

      {/* Connecting (popup) */}
      {oauthState === "connecting" && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg border border-chart-3/40 bg-chart-3/10 px-4 py-3">
            <Loader2 className="h-5 w-5 animate-spin text-chart-3" />
            <div>
              <p className="type-caption font-medium">Awaiting authorization</p>
              <p className="type-micro text-muted-foreground">
                Complete the Meta popup. If it was blocked, check for a new window.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Polling */}
      {oauthState === "polling" && (
        <div className="flex items-center gap-3 rounded-lg border border-border px-4 py-3">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <div>
            <p className="type-caption font-medium">Connecting WhatsApp</p>
            <p className="type-micro text-muted-foreground">
              Status: {session?.state?.replace(/_/g, " ") || "Verifying..."}
            </p>
          </div>
        </div>
      )}

      {/* Connected */}
      {oauthState === "connected" && (
        <div className="flex items-center gap-3 rounded-lg border border-chart-2/40 bg-chart-2/10 px-4 py-3">
          <CheckCircle2 className="h-5 w-5 text-chart-2" />
          <div>
            <p className="type-caption font-medium">WhatsApp connected</p>
            <p className="type-micro text-muted-foreground">
              Your business number has been linked.
            </p>
          </div>
        </div>
      )}

      {/* Failed */}
      {oauthState === "failed" && (
        <div className="space-y-4">
          <div className="rounded-lg border-l-4 border-destructive bg-destructive/5 px-4 py-3">
            <div className="flex items-start gap-3">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
              <div>
                <p className="type-caption font-medium text-destructive">
                  Connection failed
                </p>
                <p className="type-micro text-muted-foreground">
                  {errorMessage || "An unknown error occurred."}
                </p>
              </div>
            </div>
          </div>
          <Button onClick={handleRetry} size="pill" variant="outline" className="w-full">
            Retry Connection
          </Button>
        </div>
      )}

      {/* Cancelled */}
      {oauthState === "cancelled" && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg border border-chart-3/40 bg-chart-3/10 px-4 py-3">
            <AlertTriangle className="h-5 w-5 text-chart-3" />
            <div>
              <p className="type-caption font-medium">Connection cancelled</p>
              <p className="type-micro text-muted-foreground">
                The Meta authorization was closed without completing.
              </p>
            </div>
          </div>
          <Button onClick={handleRetry} size="pill" variant="outline" className="w-full">
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}
