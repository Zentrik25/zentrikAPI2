"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isApiClientError } from "@/lib/api/errors";
import { useAuth } from "@/providers/auth-provider";
import { loginSchema, type LoginInput } from "../types";
import { AuthCard } from "./auth-card";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [apiError, setApiError] = useState<string | null>(null);
  const [rateLimitSeconds, setRateLimitSeconds] = useState(0);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const redirectTo = searchParams.get("redirect") ?? "/dashboard";

  useEffect(() => {
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  useEffect(() => {
    if (rateLimitSeconds <= 0) return;
    countdownRef.current = setInterval(() => {
      setRateLimitSeconds((prev) => {
        if (prev <= 1) {
          if (countdownRef.current) clearInterval(countdownRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [rateLimitSeconds]);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const loginMutation = useMutation({
    mutationFn: (input: LoginInput) => login(input.email, input.password),
    onSuccess: () => {
      router.replace(redirectTo);
    },
    onError: (error) => {
      if (isApiClientError(error)) {
        if (error.status === 429) {
          const retryAfter = extractRetryAfter(error);
          setRateLimitSeconds(retryAfter);
          setApiError(
            `Too many attempts. Try again in ${retryAfter} second${retryAfter !== 1 ? "s" : ""}.`,
          );
        } else if (error.status === 401) {
          setApiError("Invalid email or password.");
        } else {
          setApiError(error.message);
        }
      } else {
        setApiError("Connection problem. Check your internet and try again.");
      }
    },
  });

  const onSubmit = (input: LoginInput) => {
    setApiError(null);
    loginMutation.mutate(input);
  };

  const isDisabled = loginMutation.isPending || rateLimitSeconds > 0;

  return (
    <AuthCard title="Sign in" subtitle="Enter your credentials to continue">
      {apiError && (
        <div className="mb-6 rounded-lg border border-[#ff3b30]/30 bg-[#ff3b30]/[0.05] px-4 py-3">
          <p className="text-[14px] text-[#ff3b30]">{apiError}</p>
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-[14px] font-medium text-[#1d1d1f]">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="h-11 rounded-lg border-[rgba(0,0,0,0.12)] bg-[#ffffff] text-[#1d1d1f] placeholder:text-[rgba(0,0,0,0.4)]"
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className="text-[12px] text-[#ff3b30]">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-[14px] font-medium text-[#1d1d1f]">Password</Label>
            <button
              type="button"
              className="text-[13px] text-[#6366f1] hover:text-[#4f46e5] transition-colors"
              onClick={() => router.push("/forgot-password")}
            >
              Forgot password?
            </button>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Minimum 8 characters"
            className="h-11 rounded-lg border-[rgba(0,0,0,0.12)] bg-[#ffffff] text-[#1d1d1f] placeholder:text-[rgba(0,0,0,0.4)]"
            {...form.register("password")}
          />
          {form.formState.errors.password && (
            <p className="text-[12px] text-[#ff3b30]">
              {form.formState.errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isDisabled}
          className="flex h-11 w-full items-center justify-center rounded-lg bg-[#1d1d1f] text-[15px] font-semibold text-[#ffffff] transition-all hover:bg-[#1d1d1f]/85 disabled:opacity-50"
        >
          {loginMutation.isPending && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}
          {loginMutation.isPending
            ? "Signing in..."
            : rateLimitSeconds > 0
              ? `Try again in ${rateLimitSeconds}s`
              : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-[14px] text-[rgba(0,0,0,0.55)]">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          className="text-[#6366f1] font-medium hover:text-[#4f46e5] transition-colors"
          onClick={() => router.push("/register")}
        >
          Create one
        </button>
      </p>
    </AuthCard>
  );
}

function extractRetryAfter(error: { data?: unknown }): number {
  if (
    error.data &&
    typeof error.data === "object" &&
    "meta" in error.data &&
    error.data.meta &&
    typeof error.data.meta === "object" &&
    "retry_after" in error.data.meta
  ) {
    const value = (error.data.meta as Record<string, unknown>).retry_after;
    if (typeof value === "number" && value > 0) return Math.ceil(value);
  }
  return 60;
}
