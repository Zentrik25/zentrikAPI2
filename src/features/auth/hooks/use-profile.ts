"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authApi } from "../api";
import type { UserFull } from "../types";
import { useAuth } from "@/providers/auth-provider";
import { useRouter } from "next/navigation";

export function useProfile() {
  return useQuery({
    queryKey: ["me"],
    queryFn: async (): Promise<UserFull> => {
      const result = await authApi.getMe();
      return result.user as unknown as UserFull;
    },
    staleTime: 60_000,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success("Profile updated");
    },
    onError: (err: Error) => toast.error(err.message || "Failed to update profile"),
  });
}

export function useUploadAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.uploadAvatar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success("Avatar updated");
    },
    onError: (err: Error) => toast.error(err.message || "Failed to upload avatar"),
  });
}

export function useDeleteAccount() {
  const { logout } = useAuth();
  const router = useRouter();
  return useMutation({
    mutationFn: authApi.deleteAccount,
    onSuccess: async () => {
      toast.success("Account deleted");
      await logout();
      router.push("/login");
    },
    onError: (err: Error) => toast.error(err.message || "Failed to delete account"),
  });
}
