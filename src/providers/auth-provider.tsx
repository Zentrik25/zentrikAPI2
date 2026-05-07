"use client";

import { apiClient } from "@/lib/api/client";
import { isApiClientError } from "@/lib/api/errors";
import type { AuthTokens } from "@/lib/api/types";
import { authApi } from "@/features/auth/api";
import type { User } from "@/features/auth/types";
import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";

const ACCESS_TOKEN_KEY = "zentrik.access_token";
const REFRESH_TOKEN_KEY = "zentrik.refresh_token";
const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000;
const REFRESH_ADVANCE_MS = 12 * 60 * 1000;

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

function isJwtMalformed(token: string): boolean {
  return decodeJwtPayload(token) === null;
}

function userFromJwt(token: string): User | null {
  const payload = decodeJwtPayload(token);
  if (!payload) return null;
  return {
    id: (payload.sub as string) ?? (payload.id as string) ?? "",
    email: (payload.email as string) ?? "",
    name: (payload.name as string) ?? (payload.full_name as string) ?? null,
    role: payload.role as User["role"],
  };
}

function readTokens(): AuthTokens | null {
  if (typeof window === "undefined") return null;
  const accessToken = window.localStorage.getItem(ACCESS_TOKEN_KEY);
  const refreshToken = window.localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!accessToken && !refreshToken) return null;
  return { accessToken: accessToken ?? "", refreshToken };
}

function persistTokens(tokens: AuthTokens) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  if (tokens.refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  }
}

function clearStoredTokens() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isServerUnreachable: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  retry: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isServerUnreachable, setIsServerUnreachable] = useState(false);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initializedRef = useRef(false);
  const restoringRef = useRef(false);
  const queryClient = useQueryClient();

  const clearRefreshTimer = useCallback(() => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  }, []);

  const clearAllAuth = useCallback(() => {
    setUser(null);
    clearRefreshTimer();
    clearStoredTokens();
    apiClient.clearAuthTokens();
    queryClient.clear();
  }, [clearRefreshTimer, queryClient]);

  const scheduleRefresh = useCallback(() => {
    clearRefreshTimer();
    refreshTimerRef.current = setTimeout(() => {
      authApi
        .refresh()
        .then((tokens) => {
          apiClient.setAuthTokens(tokens);
          persistTokens(tokens);
          scheduleRefresh();
        })
        .catch(() => {
          clearAllAuth();
          toast.error("Your session has expired. Please log in again.");
          redirectToLogin();
        });
    }, REFRESH_ADVANCE_MS);
  }, [clearRefreshTimer, clearAllAuth]);

  const restoreSession = useCallback(async () => {
    restoringRef.current = true;
    setIsLoading(true);
    setIsServerUnreachable(false);

    try {
      const stored = readTokens();
      if (!stored || !stored.accessToken) {
        setIsLoading(false);
        restoringRef.current = false;
        return;
      }

      if (isJwtMalformed(stored.accessToken)) {
        clearAllAuth();
        setIsLoading(false);
        restoringRef.current = false;
        return;
      }

      // Decode user info from JWT immediately — no network dependency
      const jwtUser = userFromJwt(stored.accessToken);
      if (jwtUser) {
        setUser(jwtUser);
      }

      apiClient.setAuthTokens(stored);

      try {
        // Validate token and get fresh user data from backend
        const data = await authApi.getMe();
        setUser(data.user);
      } catch (error) {
        if (isApiClientError(error) && error.isUnauthorized) {
          // Access token expired — try refresh
          const refreshToken = stored.refreshToken;
          if (refreshToken) {
            try {
              const tokens = await apiClient.refreshAuth();
              apiClient.setAuthTokens(tokens);
              persistTokens(tokens);
              const freshUser = userFromJwt(tokens.accessToken);
              if (freshUser) setUser(freshUser);
            } catch {
              clearAllAuth();
            }
          } else {
            clearAllAuth();
          }
        } else if (isApiClientError(error) && error.isNetworkError) {
          // Server unreachable but JWT is still valid — keep jwtUser
          if (!jwtUser) setIsServerUnreachable(true);
        }
        // Non-401, non-network errors: backend issue, keep jwtUser
      }

      if (jwtUser) {
        scheduleRefresh();
      }
    } finally {
      setIsLoading(false);
      restoringRef.current = false;
    }
  }, [clearAllAuth, scheduleRefresh]);

  // Initial session restore
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    void restoreSession();
  }, [restoreSession]);

  // Runtime unauthorized handler
  useEffect(() => {
    apiClient.configure({
      onUnauthorized: () => {
        if (restoringRef.current) return;
        clearAllAuth();
        toast.error("Your session has expired. Please log in again.");
        redirectToLogin();
      },
    });
  }, [clearAllAuth]);

  // Cross-tab synchronization
  useEffect(() => {
    function handleStorageChange(e: StorageEvent) {
      if (e.key === ACCESS_TOKEN_KEY || e.key === REFRESH_TOKEN_KEY) {
        const access = localStorage.getItem(ACCESS_TOKEN_KEY);
        const refresh = localStorage.getItem(REFRESH_TOKEN_KEY);
        if (!access && !refresh) {
          clearAllAuth();
          toast("You were logged out in another tab.");
          redirectToLogin();
        }
      }
    }

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [clearAllAuth]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => clearRefreshTimer();
  }, [clearRefreshTimer]);

  const login = useCallback(
    async (email: string, password: string) => {
      const data = await authApi.login({ email, password });
      const tokens = resolveTokens(data as unknown as Record<string, unknown>);
      apiClient.setAuthTokens(tokens);
      persistTokens(tokens);
      setUser(data.user);
      scheduleRefresh();
    },
    [scheduleRefresh],
  );

  const register = useCallback(
    async (email: string, password: string, name?: string) => {
      const data = await authApi.register({ email, password, full_name: name });
      const tokens = resolveTokens(data as unknown as Record<string, unknown>);
      apiClient.setAuthTokens(tokens);
      persistTokens(tokens);
      setUser(data.user);
      scheduleRefresh();
    },
    [scheduleRefresh],
  );

  const logout = useCallback(async () => {
    clearAllAuth();
    authApi.logout().catch(() => {
      // fire-and-forget
    });
  }, [clearAllAuth]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      isServerUnreachable,
      login,
      register,
      logout,
      retry: restoreSession,
    }),
    [user, isLoading, isServerUnreachable, login, register, logout, restoreSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

function resolveTokens(data: Record<string, unknown>): AuthTokens {
  const accessToken =
    (data.accessToken as string) ??
    (data.access_token as string) ??
    (data.access as string) ??
    "";
  const refreshToken =
    (data.refreshToken as string) ??
    (data.refresh_token as string) ??
    (data.refresh as string) ??
    null;
  return { accessToken, refreshToken };
}

function redirectToLogin() {
  if (typeof window === "undefined") return;
  const currentPath = window.location.pathname;
  if (currentPath === "/login" || currentPath === "/register") return;
  const loginUrl = new URL("/login", window.location.origin);
  loginUrl.searchParams.set("redirect", currentPath);
  window.location.replace(loginUrl.toString());
}
