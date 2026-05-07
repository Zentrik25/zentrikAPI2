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
import { registerSchema, type RegisterFormData } from "../types";
import { AuthCard } from "./auth-card";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register: registerUser } = useAuth();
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

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  const registerMutation = useMutation({
    mutationFn: (input: RegisterFormData) =>
      registerUser(input.email, input.password, input.name),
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
        } else {
          setApiError(error.message);
        }
      } else {
        setApiError("Connection problem. Check your internet and try again.");
      }
    },
  });

  const onSubmit = (input: RegisterFormData) => {
    setApiError(null);
    registerMutation.mutate(input);
  };

  const isDisabled = registerMutation.isPending || rateLimitSeconds > 0;

  return (
    <AuthCard title="Create account" subtitle="Get started with a free account">
      {apiError && (
        <div className="mb-6 rounded-lg border border-[#ff3b30]/30 bg-[#ff3b30]/[0.05] px-4 py-3">
          <p className="text-[14px] text-[#ff3b30]">{apiError}</p>
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-[14px] font-medium text-[#1d1d1f]">Full name</Label>
          <Input
            id="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            className="h-11 rounded-lg border-[rgba(0,0,0,0.12)] bg-[#ffffff] text-[#1d1d1f] placeholder:text-[rgba(0,0,0,0.4)]"
            {...form.register("name")}
          />
          {form.formState.errors.name && (
            <p className="text-[12px] text-[#ff3b30]">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>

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
          <Label htmlFor="password" className="text-[14px] font-medium text-[#1d1d1f]">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="Min 8 chars, 1 uppercase, 1 digit"
            className="h-11 rounded-lg border-[rgba(0,0,0,0.12)] bg-[#ffffff] text-[#1d1d1f] placeholder:text-[rgba(0,0,0,0.4)]"
            {...form.register("password")}
          />
          {form.formState.errors.password && (
            <p className="text-[12px] text-[#ff3b30]">
              {form.formState.errors.password.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className="text-[14px] font-medium text-[#1d1d1f]">Confirm password</Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            className="h-11 rounded-lg border-[rgba(0,0,0,0.12)] bg-[#ffffff] text-[#1d1d1f] placeholder:text-[rgba(0,0,0,0.4)]"
            {...form.register("confirmPassword")}
          />
          {form.formState.errors.confirmPassword && (
            <p className="text-[12px] text-[#ff3b30]">
              {form.formState.errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isDisabled}
          className="flex h-11 w-full items-center justify-center rounded-lg bg-[#1d1d1f] text-[15px] font-semibold text-[#ffffff] transition-all hover:bg-[#1d1d1f]/85 disabled:opacity-50"
        >
          {registerMutation.isPending && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}
          {registerMutation.isPending
            ? "Creating account..."
            : rateLimitSeconds > 0
              ? `Try again in ${rateLimitSeconds}s`
              : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-[14px] text-[rgba(0,0,0,0.55)]">
        Already have an account?{" "}
        <button
          type="button"
          className="text-[#6366f1] font-medium hover:text-[#4f46e5] transition-colors"
          onClick={() => router.push("/login")}
        >
          Sign in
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
