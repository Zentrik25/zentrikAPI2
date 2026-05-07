"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useWhatsAppConfig,
  useWhatsAppOAuthUrl,
  useDisconnectWhatsApp,
} from "@/features/channels/whatsapp/hooks/use-whatsapp-config";
import { cn } from "@/lib/cn";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
} from "lucide-react";

export default function WhatsAppPage() {
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState(false);

  const {
    data: config,
    isLoading,
    isError,
    refetch,
  } = useWhatsAppConfig();

  const oauthMutation = useWhatsAppOAuthUrl();

  const disconnectMutation = useDisconnectWhatsApp();

  useEffect(() => {
    function onFocus() {
      void refetch();
    }
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refetch]);

  async function handleConnect() {
    const redirectUri = `${window.location.origin}/dashboard/onboarding/callback`;
    const url = await oauthMutation.mutateAsync(redirectUri);
    window.open(url, "whatsapp_oauth", "width=600,height=700,noopener,noreferrer");
  }

  async function handleCopyWabaId() {
    if (!config?.waba_id) return;
    await navigator.clipboard.writeText(config.waba_id);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  function handleDisconnect() {
    disconnectMutation.mutate(undefined, {
      onSuccess: () => setConfirming(false),
    });
  }

  return (
    <div>
      <PageHeader
        title="WhatsApp"
        description="Manage your WhatsApp Business connection"
        actions={
          config && (
            <Button
              size="pill"
              onClick={handleConnect}
              disabled={oauthMutation.isPending}
            >
              <ExternalLink className="h-4 w-4" />
              Reconnect
            </Button>
          )
        }
      />

      {isLoading && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="dashboard-panel p-6 lg:col-span-2 space-y-4">
            <Skeleton className="h-7 w-48" />
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          </div>
          <div className="dashboard-panel p-6 space-y-3">
            <Skeleton className="h-12 w-12 rounded-full" />
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      )}

      {!isLoading && isError && (
        <ErrorState
          title="Failed to load WhatsApp config"
          description="Could not retrieve your WhatsApp configuration. Please try again."
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && !config && (
        <EmptyState
          icon={MessageCircle}
          title="No WhatsApp connected"
          description="Connect your WhatsApp Business number to start receiving and sending messages."
          action={
            <Button
              size="pill"
              onClick={handleConnect}
              disabled={oauthMutation.isPending}
            >
              Connect WhatsApp
            </Button>
          }
        />
      )}

      {!isLoading && !isError && config && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main config panel */}
          <div className="dashboard-panel p-6 lg:col-span-2 space-y-6">
            {/* Phone + status row */}
            <div className="flex items-start justify-between gap-4">
              <p className="text-[22px] font-semibold text-[#1d1d1f] leading-tight">
                {config.display_phone_number ?? (
                  <span className="text-muted-foreground text-[18px] font-normal">
                    Not assigned
                  </span>
                )}
              </p>
              <span className="flex items-center gap-1.5 shrink-0">
                <span
                  className={cn(
                    "inline-block h-2 w-2 rounded-full",
                    config.status === "active"
                      ? "bg-[#34c759]"
                      : "bg-[rgba(0,0,0,0.25)]",
                  )}
                />
                <span className="text-[13px] text-muted-foreground">
                  {config.status === "active" ? "Active" : "Disabled"}
                </span>
              </span>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-4">
              {/* WABA ID with copy */}
              <div>
                <p className="type-micro text-muted-foreground mb-1">WABA ID</p>
                <div className="flex items-center gap-2">
                  <p className="text-[14px] font-medium text-[#1d1d1f]">
                    {config.waba_id.slice(0, 8)}…
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyWabaId}
                    className="text-muted-foreground hover:text-[#6366f1] transition-colors"
                    aria-label="Copy WABA ID"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-[#34c759]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Business ID */}
              <div>
                <p className="type-micro text-muted-foreground mb-1">Business ID</p>
                <p className="text-[14px] font-medium text-[#1d1d1f]">
                  {config.business_id ? `${config.business_id.slice(0, 8)}…` : "—"}
                </p>
              </div>

              {/* Phone Number ID */}
              <div>
                <p className="type-micro text-muted-foreground mb-1">Phone Number ID</p>
                <p className="text-[14px] font-medium text-[#1d1d1f]">
                  {config.phone_number_id
                    ? `${config.phone_number_id.slice(0, 8)}…`
                    : "—"}
                </p>
              </div>

              {/* Connected since */}
              <div>
                <p className="type-micro text-muted-foreground mb-1">Connected since</p>
                <p className="text-[14px] font-medium text-[#1d1d1f]">
                  {config.created_at
                    ? new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
                        new Date(config.created_at),
                      )
                    : "—"}
                </p>
              </div>
            </div>
          </div>

          {/* Webhook status panel */}
          <div className="dashboard-panel p-6 flex flex-col gap-4">
            {config.webhook_status === "healthy" ? (
              <>
                <div className="flex h-12 w-12 rounded-full bg-[#34c759]/[0.12] items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-[#34c759]" />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-[#1d1d1f]">Webhook Active</p>
                  <p className="mt-1 text-[13px] text-muted-foreground leading-relaxed">
                    Meta is delivering messages to Zentrik in real time.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="flex h-12 w-12 rounded-full bg-amber-400/[0.12] items-center justify-center">
                  <AlertCircle className="h-6 w-6 text-amber-500" />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-[#1d1d1f]">Webhook Status Unknown</p>
                  <p className="mt-1 text-[13px] text-muted-foreground leading-relaxed">
                    Messages may be delayed. Check your Meta app configuration.
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Danger zone */}
          <div className="dashboard-panel border border-[#ef4444]/20 p-6 lg:col-span-3">
            <p className="type-tile-heading text-[#ef4444]">Danger zone</p>
            <p className="mt-1 text-[14px] text-muted-foreground">
              Disconnect WhatsApp. This will stop all automated messaging immediately.
            </p>
            <div className="mt-4">
              {confirming ? (
                <div className="flex items-center gap-3">
                  <span className="type-caption text-muted-foreground">Are you sure?</span>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={disconnectMutation.isPending}
                    onClick={handleDisconnect}
                  >
                    {disconnectMutation.isPending ? "Disconnecting…" : "Yes, disconnect"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirming(false)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  className="border-[#ef4444] text-[#ef4444] hover:bg-[#ef4444]/[0.06]"
                  onClick={() => setConfirming(true)}
                >
                  Disconnect
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
