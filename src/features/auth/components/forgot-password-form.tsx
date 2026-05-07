"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { Loader2, MailCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isApiClientError } from "@/lib/api/errors";
import { authApi } from "@/features/auth/api";
import { AuthCard } from "./auth-card";

const forgotPasswordSchema = z.object({
  email: z.string().min(1, "Email is required").email("Valid email required"),
});

type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const router = useRouter();
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const forgotMutation = useMutation({
    mutationFn: (input: ForgotPasswordInput) =>
      authApi.forgotPassword(input.email),
    onSuccess: () => {
      setIsSuccess(true);
    },
    onError: (error) => {
      if (isApiClientError(error)) {
        if (error.status === 429) {
          setApiError("Too many attempts. Please wait and try again.");
        } else {
          setApiError(error.message);
        }
      } else {
        setApiError("Connection problem. Check your internet and try again.");
      }
    },
  });

  const onSubmit = (input: ForgotPasswordInput) => {
    setApiError(null);
    forgotMutation.mutate(input);
  };

  if (isSuccess) {
    return (
      <AuthCard
        title="Check your email"
        subtitle="If an account exists for that address, we've sent a password reset link."
      >
        <div className="flex flex-col items-center gap-4">
          <MailCheck className="h-12 w-12 text-[#6366f1]" />
          <p className="text-[14px] text-[rgba(0,0,0,0.55)] text-center">
            Didn&apos;t receive the email? Check your spam folder or try again.
          </p>
          <button
            type="button"
            className="flex h-11 w-full items-center justify-center rounded-lg border border-[rgba(0,0,0,0.10)] bg-transparent text-[15px] font-semibold text-[#1d1d1f] transition-colors hover:bg-[rgba(0,0,0,0.03)]"
            onClick={() => router.push("/login")}
          >
            Back to sign in
          </button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Reset your password" subtitle="Enter your email and we'll send you a reset link">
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

        <button
          type="submit"
          disabled={forgotMutation.isPending}
          className="flex h-11 w-full items-center justify-center rounded-lg bg-[#1d1d1f] text-[15px] font-semibold text-[#ffffff] transition-all hover:bg-[#1d1d1f]/85 disabled:opacity-50"
        >
          {forgotMutation.isPending && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}
          {forgotMutation.isPending
            ? "Sending..."
            : "Send reset link"}
        </button>
      </form>

      <p className="mt-6 text-center text-[14px] text-[rgba(0,0,0,0.55)]">
        <button
          type="button"
          className="text-[#6366f1] font-medium hover:text-[#4f46e5] transition-colors"
          onClick={() => router.push("/login")}
        >
          Back to sign in
        </button>
      </p>
    </AuthCard>
  );
}
