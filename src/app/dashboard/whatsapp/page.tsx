"use client";

import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

const ACCESS_TOKEN_KEY = "zentrik.access_token";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
const CHANNELS_ENDPOINT = "/api/v1/whatsapp/channels";
const OAUTH_ENDPOINT = "/api/v1/whatsapp/oauth-url";

interface ApiEnvelope<TData> {
  success: boolean;
  message: string;
  data: TData;
}

interface WhatsAppChannel {
  id: string;
  display_phone_number: string | null;
  phone_number_id: string | null;
  waba_id: string | null;
  status: "active" | "disabled" | string;
  business_id?: string | null;
  webhook_status?: "healthy" | "unknown" | string | null;
  created_at?: string | null;
}

interface ChannelsData {
  channels?: WhatsAppChannel[];
  items?: WhatsAppChannel[];
  results?: WhatsAppChannel[];
}

interface OAuthData {
  url?: string;
  oauth_url?: string;
  meta_oauth_url?: string;
}

function apiUrl(endpoint: string) {
  return `${API_BASE_URL.replace(/\/$/, "")}${endpoint}`;
}

function authHeaders() {
  const headers = new Headers();
  headers.set("Content-Type", "application/json");

  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem(ACCESS_TOKEN_KEY);
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  return headers;
}

async function readError(response: Response) {
  try {
    const body = (await response.json()) as { message?: string; detail?: string };
    return body.message ?? body.detail ?? `Request failed with ${response.status}`;
  } catch {
    return `Request failed with ${response.status}`;
  }
}

function unwrapChannels(data: WhatsAppChannel[] | ChannelsData) {
  if (Array.isArray(data)) {
    return data;
  }

  return data.channels ?? data.items ?? data.results ?? [];
}

async function fetchChannels() {
  const response = await fetch(apiUrl(CHANNELS_ENDPOINT), {
    headers: authHeaders(),
  });

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  const envelope = (await response.json()) as ApiEnvelope<
    WhatsAppChannel[] | ChannelsData
  >;
  return unwrapChannels(envelope.data);
}

async function fetchOAuthUrl() {
  const response = await fetch(apiUrl(OAUTH_ENDPOINT), {
    headers: authHeaders(),
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  const envelope = (await response.json()) as ApiEnvelope<OAuthData>;
  const url =
    envelope.data.url ?? envelope.data.oauth_url ?? envelope.data.meta_oauth_url;

  if (!url) {
    throw new Error("OAuth URL was not returned by the API.");
  }

  return url;
}

function truncate(value: string | null) {
  if (!value) {
    return "Not available";
  }

  if (value.length <= 14) {
    return value;
  }

  return `${value.slice(0, 6)}...${value.slice(-6)}`;
}

function formatDate(value?: string | null) {
  if (!value) {
    return "Unknown";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function statusLabel(status: string) {
  return status === "active" ? "Active" : "Disabled";
}

function isWebhookHealthy(channel: WhatsAppChannel) {
  if (channel.webhook_status) {
    return channel.webhook_status === "healthy";
  }

  return channel.status === "active";
}

function ConfigSkeleton() {
  return (
    <div className="rounded-[12px] border border-slate-200 bg-white p-5">
      <div className="animate-pulse space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="h-5 w-44 rounded bg-slate-200" />
          <div className="h-6 w-16 rounded-[6px] bg-slate-200" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-12 rounded-[8px] bg-slate-200" />
          <div className="h-12 rounded-[8px] bg-slate-200" />
          <div className="h-12 rounded-[8px] bg-slate-200" />
          <div className="h-12 rounded-[8px] bg-slate-200" />
        </div>
        <div className="h-20 rounded-[8px] bg-slate-200" />
      </div>
    </div>
  );
}

function ErrorBanner({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss?: () => void;
}) {
  return (
    <div className="flex items-start gap-3 rounded-[8px] border border-amber-300 bg-amber-50 px-4 py-3 text-[14px] font-normal text-amber-900">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="flex-1">{message}</p>
      {onDismiss && (
        <button
          aria-label="Dismiss error"
          className="rounded-[6px] p-0.5 text-amber-900 hover:bg-amber-100"
          onClick={onDismiss}
          type="button"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const active = status === "active";

  return (
    <span
      className={
        active
          ? "rounded-[6px] bg-green-100 px-3 py-1 text-[10px] font-medium text-green-700"
          : "rounded-[6px] bg-slate-100 px-3 py-1 text-[10px] font-medium text-slate-600"
      }
    >
      {statusLabel(status)}
    </span>
  );
}

function Detail({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[12px] text-slate-500">{label}</p>
      <div className="mt-1 min-w-0 text-[14px] font-normal tracking-normal text-slate-900">
        {children}
      </div>
    </div>
  );
}

function ConfirmDialog({
  channel,
  isDisconnecting,
  onCancel,
  onConfirm,
}: {
  channel: WhatsAppChannel | null;
  isDisconnecting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!channel) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4">
      <div className="w-full max-w-md rounded-[12px] border border-slate-200 bg-white p-5 shadow-xl">
        <h2 className="text-[18px] font-semibold leading-6 tracking-normal text-slate-950">
          Disconnect WhatsApp
        </h2>
        <p className="mt-3 text-[14px] font-normal leading-5 tracking-normal text-slate-600">
          This will stop all WhatsApp messaging for this number. This action
          cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            className="rounded-[8px] border border-slate-300 px-4 py-2 text-[14px] font-medium text-slate-700 hover:bg-slate-100"
            disabled={isDisconnecting}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="rounded-[8px] border border-[#dc2626] bg-[#dc2626] px-4 py-2 text-[14px] font-medium text-white hover:bg-red-700 disabled:opacity-60"
            disabled={isDisconnecting}
            onClick={onConfirm}
            type="button"
          >
            Disconnect
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({
  error,
  onConnect,
}: {
  error: string | null;
  onConnect: () => void;
}) {
  return (
    <div className="rounded-[12px] border border-slate-200 bg-white p-5">
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-blue-50 text-[#2563eb]">
          <MessageCircle className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-[18px] font-semibold leading-6 tracking-normal text-slate-950">
            No WhatsApp channels connected
          </h2>
          <p className="mt-1 text-[14px] font-normal leading-5 tracking-normal text-slate-600">
            Connect a WhatsApp Business number through onboarding to start
            receiving and sending messages.
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-[8px] bg-[#2563eb] px-4 py-2 text-[14px] font-medium text-white hover:bg-blue-700"
          onClick={onConnect}
          type="button"
        >
          <ExternalLink className="h-4 w-4" />
          Connect WhatsApp
        </button>
      </div>
      {error && (
        <div className="mt-5">
          <ErrorBanner message={error} />
        </div>
      )}
    </div>
  );
}

function WhatsAppCard({
  channel,
  copied,
  error,
  isDisconnecting,
  onCopyWaba,
  onReconnect,
  onDisconnect,
  onClearError,
}: {
  channel: WhatsAppChannel;
  copied: boolean;
  error: string | null;
  isDisconnecting: boolean;
  onCopyWaba: () => void;
  onReconnect: () => void;
  onDisconnect: () => void;
  onClearError: () => void;
}) {
  const webhookHealthy = isWebhookHealthy(channel);

  return (
    <div className="overflow-hidden rounded-[12px] border border-slate-200 bg-white">
      <div className="space-y-5 p-5">
        {error && <ErrorBanner message={error} onDismiss={onClearError} />}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="truncate text-[18px] font-semibold leading-6 tracking-normal text-slate-950">
              {channel.display_phone_number ?? "WhatsApp number"}
            </h2>
            <p className="mt-1 truncate text-[14px] font-normal tracking-normal text-slate-600">
              Phone number ID {truncate(channel.phone_number_id)}
            </p>
          </div>
          <StatusPill status={channel.status} />
        </div>

        <div className="grid gap-4 text-[14px] font-normal tracking-normal text-slate-600 sm:grid-cols-2">
          <Detail label="WABA ID">
            <button
              className="inline-flex max-w-full items-center gap-2 rounded-[6px] text-left text-slate-900 hover:text-[#2563eb]"
              disabled={!channel.waba_id}
              onClick={onCopyWaba}
              title="Copy WABA ID"
              type="button"
            >
              <span className="truncate">{truncate(channel.waba_id)}</span>
              {channel.waba_id &&
                (copied ? (
                  <Check className="h-4 w-4 shrink-0 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4 shrink-0" />
                ))}
            </button>
          </Detail>

          <Detail label="Business ID">
            <span className="truncate">{truncate(channel.business_id ?? null)}</span>
          </Detail>

          <Detail label="Webhook status">
            <span className="flex items-center gap-2">
              <span
                className={
                  webhookHealthy
                    ? "h-2.5 w-2.5 rounded-full bg-green-500"
                    : "h-2.5 w-2.5 rounded-full bg-amber-400"
                }
              />
              {webhookHealthy ? "Healthy" : "Unknown"}
            </span>
          </Detail>

          <Detail label="Connected since">{formatDate(channel.created_at)}</Detail>
        </div>

        <button
          className="inline-flex items-center gap-2 rounded-[8px] bg-[#2563eb] px-4 py-2 text-[14px] font-medium text-white hover:bg-blue-700"
          onClick={onReconnect}
          type="button"
        >
          <ExternalLink className="h-4 w-4" />
          Reconnect
        </button>
      </div>

      <div className="border-t border-[#dc2626]/20 bg-[#dc2626]/15 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-[14px] font-semibold tracking-normal text-[#dc2626]">
              Danger zone
            </h3>
            <p className="mt-1 text-[14px] font-normal leading-5 tracking-normal text-slate-700">
              Disconnect this number from WhatsApp messaging.
            </p>
          </div>
          <button
            className="inline-flex items-center justify-center gap-2 rounded-[8px] border border-[#dc2626] bg-transparent px-4 py-2 text-[14px] font-medium text-[#dc2626] hover:bg-[#dc2626]/10 disabled:opacity-60"
            disabled={isDisconnecting}
            onClick={onDisconnect}
            type="button"
          >
            <Trash2 className="h-4 w-4" />
            Disconnect
          </button>
        </div>
      </div>
    </div>
  );
}

export default function WhatsAppPage() {
  const [channels, setChannels] = useState<WhatsAppChannel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [oauthError, setOauthError] = useState<string | null>(null);
  const [copiedChannelId, setCopiedChannelId] = useState<string | null>(null);
  const [confirmChannel, setConfirmChannel] = useState<WhatsAppChannel | null>(
    null,
  );
  const [disconnectingChannelId, setDisconnectingChannelId] = useState<
    string | null
  >(null);

  const loadChannels = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      setChannels(await fetchChannels());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load WhatsApp channels.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadChannels();
  }, [loadChannels]);

  useEffect(() => {
    function handleFocus() {
      void loadChannels();
    }

    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [loadChannels]);

  async function handleReconnect() {
    setError(null);
    setOauthError(null);

    try {
      const url = await fetchOAuthUrl();
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Could not start the Meta OAuth flow.";
      if (channels.length > 0) {
        setError(message);
      } else {
        setOauthError(message);
      }
    }
  }

  async function handleCopyWaba(channel: WhatsAppChannel) {
    if (!channel.waba_id) {
      return;
    }

    await navigator.clipboard.writeText(channel.waba_id);
    setCopiedChannelId(channel.id);
    window.setTimeout(() => setCopiedChannelId(null), 1600);
  }

  async function handleDisconnect() {
    if (!confirmChannel) {
      return;
    }

    const target = confirmChannel;
    const previousChannels = channels;
    setConfirmChannel(null);
    setError(null);
    setDisconnectingChannelId(target.id);
    setChannels((current) => current.filter((channel) => channel.id !== target.id));

    try {
      const response = await fetch(
        apiUrl(`${CHANNELS_ENDPOINT}/${encodeURIComponent(target.id)}`),
        {
          method: "DELETE",
          headers: authHeaders(),
        },
      );

      if (!response.ok) {
        throw new Error(await readError(response));
      }
    } catch (requestError) {
      setChannels(previousChannels);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not disconnect WhatsApp channel.",
      );
    } finally {
      setDisconnectingChannelId(null);
    }
  }

  return (
    <div className="min-h-full bg-slate-50 font-sans tracking-normal">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-[18px] font-semibold leading-6 tracking-normal text-slate-950">
            Connected Numbers ({channels.length})
          </h1>
          {channels.length > 0 && (
            <button
              className="inline-flex items-center gap-2 rounded-[8px] bg-[#2563eb] px-4 py-2 text-[14px] font-medium text-white hover:bg-blue-700"
              onClick={handleReconnect}
              type="button"
            >
              <ExternalLink className="h-4 w-4" />
              Connect WhatsApp
            </button>
          )}
        </div>

        <div className="grid gap-6">
          {isLoading && (
            <>
              <ConfigSkeleton />
              <ConfigSkeleton />
            </>
          )}

          {!isLoading && error && channels.length === 0 && (
            <div className="rounded-[12px] border border-slate-200 bg-white p-5">
              <ErrorBanner message={error} onDismiss={() => setError(null)} />
            </div>
          )}

          {!isLoading && !error && channels.length === 0 && (
            <EmptyState error={oauthError} onConnect={handleReconnect} />
          )}

          {!isLoading &&
            channels.map((channel) => (
              <WhatsAppCard
                key={channel.id}
                channel={channel}
                copied={copiedChannelId === channel.id}
                error={error}
                isDisconnecting={disconnectingChannelId === channel.id}
                onClearError={() => setError(null)}
                onCopyWaba={() => handleCopyWaba(channel)}
                onDisconnect={() => setConfirmChannel(channel)}
                onReconnect={handleReconnect}
              />
            ))}
        </div>
      </div>

      <ConfirmDialog
        channel={confirmChannel}
        isDisconnecting={disconnectingChannelId !== null}
        onCancel={() => setConfirmChannel(null)}
        onConfirm={handleDisconnect}
      />
    </div>
  );
}
