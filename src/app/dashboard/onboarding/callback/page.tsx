"use client";

import { useEffect } from "react";
import { Loader2 } from "lucide-react";

/**
 * Lightweight OAuth callback page.
 *
 * Meta redirects here after the user completes embedded signup:
 *   /dashboard/onboarding/callback?code=...&state=...
 *
 * If this page is inside a popup, it posts the params to the opener and
 * closes itself. If it's a top-level redirect (popup was blocked), the
 * opener is null and we redirect to the main onboarding page so the
 * component there can pick up the params from the URL.
 */
export default function OAuthCallbackPage() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const state = params.get("state");

    if (!code || !state) {
      // No OAuth params — go back to onboarding
      window.location.replace("/dashboard/onboarding");
      return;
    }

    if (window.opener && !window.opener.closed) {
      // Running inside the popup — post to parent and close
      window.opener.postMessage(
        { code, state },
        window.location.origin,
      );
      window.close();
    } else {
      // Top-level redirect (popup was blocked) — hand off to main onboarding page
      window.location.replace(
        `/dashboard/onboarding?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
      );
    }
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Completing WhatsApp connection…</span>
      </div>
    </div>
  );
}
