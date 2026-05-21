import { apiClient } from "@/lib/api/client";
import type { AuthTokens } from "@/lib/api/types";
import type { LoginInput, RegisterInput, User, UserFull } from "./types";

export const authApi = {
  register: (input: RegisterInput) =>
    apiClient.post<{ user: User; accessToken: string; refreshToken: string }>(
      "/api/v1/auth/register",
      input,
    ),

  login: (input: LoginInput) =>
    apiClient.post<{ user: User; accessToken: string; refreshToken: string }>(
      "/api/v1/auth/login",
      input,
    ),

  logout: () => {
    const refreshToken = apiClient.getAuthTokens()?.refreshToken;
    return apiClient.post<void>("/api/v1/auth/logout", refreshToken ? { refresh_token: refreshToken } : {});
  },

  getMe: () => apiClient.get<{ user: User }>("/api/v1/auth/me"),

  refresh: () => apiClient.refreshAuth() as Promise<AuthTokens>,

  forgotPassword: (email: string) =>
    apiClient.post<void>("/api/v1/auth/forgot-password", { email }, { auth: false }),

  updateProfile: (input: {
    full_name?: string;
    email?: string;
    current_password?: string;
    new_password?: string;
    phone_number?: string | null;
    whatsapp_number?: string | null;
    bio?: string | null;
  }) => apiClient.patch<{ user: UserFull }>("/api/v1/auth/me", input),

  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return apiClient.post<{ user: UserFull }>("/api/v1/auth/me/avatar", form);
  },

  deleteAccount: (currentPassword: string) =>
    apiClient.delete<void>("/api/v1/auth/account", {
      body: { current_password: currentPassword },
    }),
};
