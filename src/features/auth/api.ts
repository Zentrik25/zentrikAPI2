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

  logout: () => apiClient.post<void>("/api/v1/auth/logout"),

  getMe: () => apiClient.get<{ user: User }>("/api/v1/auth/me"),

  refresh: () => apiClient.refreshAuth() as Promise<AuthTokens>,

  forgotPassword: (email: string) =>
    apiClient.post<void>("/api/v1/auth/forgot-password", { email }, { auth: false }),

  updateProfile: (input: {
    full_name?: string;
    email?: string;
    current_password?: string;
    new_password?: string;
  }) => apiClient.patch<{ user: UserFull }>("/api/v1/auth/me", input),

  deleteAccount: (currentPassword: string) =>
    apiClient.delete<void>("/api/v1/auth/account", {
      body: { current_password: currentPassword },
    }),
};
