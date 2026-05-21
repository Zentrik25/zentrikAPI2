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

export interface ManualConnectInput {
  waba_id: string;
  phone_number_id: string;
  access_token: string;
  display_phone_number?: string;
  business_id?: string;
}

export function useConnectWhatsAppManual() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ManualConnectInput) =>
      apiClient.post<WhatsAppConfig>("/api/v1/channels/whatsapp/config/manual", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("WhatsApp connected successfully");
    },
    onError: (err) => {
      const message =
        isApiClientError(err) && err.message
          ? err.message
          : "Failed to connect — check your credentials";
      toast.error(message);
    },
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

// ── Business profile ──────────────────────────────────────────────────────────

export interface WhatsAppBusinessProfile {
  about: string | null;
  address: string | null;
  description: string | null;
  email: string | null;
  profile_picture_url: string | null;
  websites: string[];
  vertical: string | null;
}

const PROFILE_KEY = ["whatsapp-business-profile"] as const;

export function useWhatsAppBusinessProfile() {
  return useQuery({
    queryKey: PROFILE_KEY,
    queryFn: async (): Promise<WhatsAppBusinessProfile | null> => {
      try {
        return await apiClient.get<WhatsAppBusinessProfile>("/api/v1/channels/whatsapp/profile");
      } catch (err) {
        if (isApiClientError(err) && (err.status === 404 || err.status === 400)) return null;
        throw err;
      }
    },
    retry: false,
  });
}

export function useUpdateWhatsAppProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Omit<WhatsAppBusinessProfile, "profile_picture_url">>) =>
      apiClient.patch<WhatsAppBusinessProfile>("/api/v1/channels/whatsapp/profile", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
      toast.success("Business profile updated");
    },
    onError: (err) => {
      const msg = isApiClientError(err) ? err.message : "Failed to update profile";
      toast.error(msg);
    },
  });
}

export function useUploadWhatsAppProfilePicture() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append("file", file);
      return apiClient.post<WhatsAppBusinessProfile>("/api/v1/channels/whatsapp/profile/picture", form);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
      toast.success("Profile picture updated");
    },
    onError: () => toast.error("Failed to upload profile picture"),
  });
}
