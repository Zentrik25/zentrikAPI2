"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { isApiClientError } from "@/lib/api/errors";
import { toast } from "sonner";

export interface WhatsAppConfig {
  waba_id: string;
  phone_number_id: string | null;
  display_phone_number: string | null;
  status: "active" | "disabled";
  business_id: string | null;
  webhook_status: "healthy" | "unknown";
  created_at: string | null;
}

const QUERY_KEY = ["whatsapp-config"] as const;

export function useWhatsAppConfig() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: async (): Promise<WhatsAppConfig | null> => {
      try {
        return await apiClient.get<WhatsAppConfig>("/api/v1/channels/whatsapp/config");
      } catch (err) {
        if (isApiClientError(err) && err.status === 404) return null;
        throw err;
      }
    },
    retry: false,
  });
}

export function useWhatsAppOAuthUrl() {
  return useMutation({
    mutationFn: async (redirectUri: string): Promise<string> => {
      const result = await apiClient.get<{ url: string }>(
        `/api/v1/channels/whatsapp/oauth-url?redirect_uri=${encodeURIComponent(redirectUri)}`
      );
      return result.url;
    },
    onError: () => toast.error("Could not generate OAuth URL"),
  });
}

export function useDisconnectWhatsApp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiClient.delete<null>("/api/v1/channels/whatsapp/config", {
        body: { confirm: true },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("WhatsApp disconnected");
    },
    onError: () => toast.error("Failed to disconnect WhatsApp"),
  });
}
