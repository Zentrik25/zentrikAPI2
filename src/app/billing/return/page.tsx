"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { billingApi } from "@/features/billing/api";
import { Check, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

type State = "polling" | "active" | "timeout" | "error";

export default function BillingReturnPage() {
  const router = useRouter();
  const [state, setState] = useState<State>("polling");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countRef = useRef(0);

  useEffect(() => {
    intervalRef.current = setInterval(async () => {
      countRef.current += 1;

      if (countRef.current > 30) {
        clearInterval(intervalRef.current!);
        setState("timeout");
        return;
      }

      try {
        const status = await billingApi.getStatus();
        if (status.status === "active") {
          clearInterval(intervalRef.current!);
          setState("active");
        }
      } catch {
        // keep polling
      }
    }, 3000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-120px)] items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-[rgba(0,0,0,0.10)] bg-white p-8 text-center shadow-sm">
        {state === "polling" && (
          <>
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-[#6366f1]" />
            <h2 className="mt-5 text-[20px] font-semibold text-[#1d1d1f]">Confirming payment</h2>
            <p className="mt-2 text-[13px] leading-[1.6] text-[rgba(0,0,0,0.50)]">
              Please wait while we confirm your payment with Paynow.
            </p>
          </>
        )}

        {state === "active" && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[rgba(34,197,94,0.12)]">
              <Check className="h-7 w-7 text-[#16a34a]" />
            </div>
            <h2 className="mt-5 text-[20px] font-semibold text-[#1d1d1f]">Payment confirmed!</h2>
            <p className="mt-2 text-[13px] leading-[1.6] text-[rgba(0,0,0,0.50)]">
              Your subscription is now active. Enjoy full access to Zentrik.
            </p>
            <Button className="mt-6 w-full" asChild>
              <Link href="/dashboard/billing">Go to billing</Link>
            </Button>
          </>
        )}

        {state === "timeout" && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[rgba(234,179,8,0.12)]">
              <XCircle className="h-7 w-7 text-[#a16207]" />
            </div>
            <h2 className="mt-5 text-[20px] font-semibold text-[#1d1d1f]">Taking longer than expected</h2>
            <p className="mt-2 text-[13px] leading-[1.6] text-[rgba(0,0,0,0.50)]">
              We could not confirm your payment automatically. If you were charged, your subscription will activate shortly. Check your billing page.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <Button className="w-full" asChild>
                <Link href="/dashboard/billing">Check billing</Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/dashboard/billing/checkout">Try again</Link>
              </Button>
            </div>
          </>
        )}

        {state === "error" && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[rgba(239,68,68,0.10)]">
              <XCircle className="h-7 w-7 text-red-500" />
            </div>
            <h2 className="mt-5 text-[20px] font-semibold text-[#1d1d1f]">Something went wrong</h2>
            <p className="mt-2 text-[13px] leading-[1.6] text-[rgba(0,0,0,0.50)]">
              An unexpected error occurred. Please contact support if this persists.
            </p>
            <Button variant="outline" className="mt-6 w-full" asChild>
              <Link href="/dashboard/billing">Back to billing</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
