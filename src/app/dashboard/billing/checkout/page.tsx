"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBillingPlans, useBillingStatus, useSubscribe, useCheckTransaction } from "@/features/billing/hooks/use-billing";
import type { BillingPlan, PaymentMethod } from "@/features/billing/types";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

function EcoCashIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 72 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <text x="0" y="22" fill="#1B4FA0" fontSize="22" fontWeight="800" fontFamily="Arial, sans-serif">Eco</text>
      <text x="38" y="22" fill="#EE1B24" fontSize="22" fontWeight="800" fontFamily="Arial, sans-serif">Cash</text>
    </svg>
  );
}

function OneMoneyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 72 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <text x="0" y="24" fill="#231F20" fontSize="26" fontWeight="900" fontFamily="Arial, sans-serif">1</text>
      <text x="18" y="24" fill="#F7941D" fontSize="18" fontWeight="800" fontFamily="Arial, sans-serif">MONEY</text>
    </svg>
  );
}

function CardIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="28" rx="4" fill="#1A56DB" />
      <rect x="4" y="9" width="32" height="5" fill="white" opacity="0.9" />
      <rect x="4" y="18" width="10" height="3" rx="1" fill="white" opacity="0.7" />
      <rect x="17" y="18" width="7" height="3" rx="1" fill="white" opacity="0.7" />
    </svg>
  );
}

type BrandedPaymentMethod = {
  value: PaymentMethod;
  label: string;
  icon: React.FC<{ className?: string }>;
  requiresPhone: boolean;
  brand: { border: string; bg: string; text: string; btnBg: string; btnHover: string };
};

const PAYMENT_METHODS: BrandedPaymentMethod[] = [
  {
    value: "ecocash",
    label: "EcoCash",
    icon: EcoCashIcon,
    requiresPhone: true,
    brand: {
      border: "#1B4FA0",
      bg: "rgba(27,79,160,0.05)",
      text: "#1B4FA0",
      btnBg: "#EE1B24",
      btnHover: "#CC1520",
    },
  },
  {
    value: "onemoney",
    label: "OneMoney",
    icon: OneMoneyIcon,
    requiresPhone: true,
    brand: {
      border: "#F7941D",
      bg: "rgba(247,148,29,0.07)",
      text: "#C97A10",
      btnBg: "#F7941D",
      btnHover: "#D97B0E",
    },
  },
  {
    value: "card",
    label: "Card / Bank",
    icon: CardIcon,
    requiresPhone: false,
    brand: {
      border: "#1A56DB",
      bg: "rgba(26,86,219,0.06)",
      text: "#1447B8",
      btnBg: "#1A56DB",
      btnHover: "#1447B8",
    },
  },
];

function validatePhone(phone: string): string | null {
  const cleaned = phone.replace(/[\s\-]/g, "");
  if (!cleaned.startsWith("07")) return "Phone number must start with 07";
  if (cleaned.length !== 10) return "Phone number must be exactly 10 digits";
  if (!/^\d+$/.test(cleaned)) return "Phone number must contain digits only";
  return null;
}

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planSlug = searchParams.get("plan");

  const { data: plans, isLoading: plansLoading } = useBillingPlans();
  const { data: billingStatus } = useBillingStatus();
  const subscribe = useSubscribe();
  const checkTransaction = useCheckTransaction();

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>("ecocash");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);

  const [polling, setPolling] = useState(false);
  const [pollReference, setPollReference] = useState<string | null>(null);
  const [pollStatus, setPollStatus] = useState<string | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollCountRef = useRef(0);

  const plan: BillingPlan | undefined = plans?.find((p) => p.slug === planSlug);
  const requiresPhone = PAYMENT_METHODS.find((m) => m.value === selectedMethod)?.requiresPhone ?? false;
  const isDowngrade = billingStatus && plan && !billingStatus.is_free && plan.price < billingStatus.price;

  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  function startPolling(reference: string) {
    setPollReference(reference);
    setPolling(true);
    pollCountRef.current = 0;

    pollingRef.current = setInterval(async () => {
      pollCountRef.current += 1;

      if (pollCountRef.current > 24) {
        clearInterval(pollingRef.current!);
        setPolling(false);
        setPollStatus("timeout");
        return;
      }

      const result = await checkTransaction.mutateAsync(reference).catch(() => null);
      if (!result) return;

      if (result.paid) {
        clearInterval(pollingRef.current!);
        setPolling(false);
        setPollStatus("paid");
        setTimeout(() => router.push("/dashboard/billing"), 1500);
      } else if (result.status === "failed" || result.status === "cancelled") {
        clearInterval(pollingRef.current!);
        setPolling(false);
        setPollStatus(result.status);
      }
    }, 5000);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!plan) return;

    if (requiresPhone) {
      const err = validatePhone(phone);
      setPhoneError(err);
      if (err) return;
    }

    const result = await subscribe.mutateAsync({
      plan_id: plan.id,
      payment_method: selectedMethod,
      phone_number: requiresPhone ? phone.replace(/[\s\-]/g, "") : undefined,
    }).catch(() => null);

    if (!result) return;

    if (result.redirect_url) {
      window.location.href = result.redirect_url;
      return;
    }

    if (result.poll_url && result.reference) {
      startPolling(result.reference);
    }
  }

  if (plansLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-[rgba(0,0,0,0.25)]" />
      </div>
    );
  }

  if (!plan) {
    return (
      <div>
        <PageHeader title="Checkout" />
        <p className="text-[rgba(0,0,0,0.55)]">Plan not found. Please go back and select a plan.</p>
        <Button variant="outline" className="mt-4" onClick={() => router.push("/dashboard/billing")}>
          Back to billing
        </Button>
      </div>
    );
  }

  if (polling || pollStatus) {
    return (
      <div>
        <PageHeader title="Processing Payment" />
        <div className="mx-auto max-w-md rounded-2xl border border-[rgba(0,0,0,0.10)] bg-white p-8 text-center">
          {polling && (
            <>
              {(() => {
                const activeBrand = PAYMENT_METHODS.find((m) => m.value === selectedMethod)!.brand;
                return (
                  <Loader2
                    className="mx-auto h-10 w-10 animate-spin"
                    style={{ color: activeBrand.btnBg }}
                  />
                );
              })()}
              <p className="mt-4 text-[16px] font-medium text-[#1d1d1f]">Waiting for payment confirmation</p>
              <p className="mt-1 text-[13px] text-[rgba(0,0,0,0.45)]">
                {selectedMethod === "ecocash"
                  ? "Please approve the EcoCash prompt on your phone."
                  : selectedMethod === "onemoney"
                  ? "Please approve the OneMoney prompt on your phone."
                  : "Processing your card payment…"}
              </p>
            </>
          )}
          {pollStatus === "paid" && (
            <>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[rgba(34,197,94,0.12)]">
                <Check className="h-7 w-7 text-[#16a34a]" />
              </div>
              <p className="mt-4 text-[16px] font-medium text-[#1d1d1f]">Payment confirmed!</p>
              <p className="mt-1 text-[13px] text-[rgba(0,0,0,0.45)]">Redirecting to billing…</p>
            </>
          )}
          {(pollStatus === "failed" || pollStatus === "cancelled") && (
            <>
              <p className="text-[16px] font-medium text-[#1d1d1f]">
                Payment {pollStatus === "cancelled" ? "cancelled" : "failed"}
              </p>
              <p className="mt-1 text-[13px] text-[rgba(0,0,0,0.45)]">Please try again.</p>
              <Button className="mt-6" onClick={() => { setPollStatus(null); setPollReference(null); }}>
                Try again
              </Button>
            </>
          )}
          {pollStatus === "timeout" && (
            <>
              <p className="text-[16px] font-medium text-[#1d1d1f]">Payment timed out</p>
              <p className="mt-1 text-[13px] text-[rgba(0,0,0,0.45)]">
                We did not receive confirmation. If you were charged, contact support.
              </p>
              <Button className="mt-6" onClick={() => { setPollStatus(null); setPollReference(null); }}>
                Try again
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={isDowngrade ? "Switch Plan" : "Checkout"}
        description={
          isDowngrade
            ? `Switching from ${billingStatus!.plan_name} to ${plan.name} — $${plan.price.toFixed(2)}/month`
            : `${plan.name} plan — $${plan.price.toFixed(2)}/month`
        }
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="rounded-2xl border border-[rgba(0,0,0,0.10)] bg-white p-6">
            <h2 className="text-[15px] font-semibold text-[#1d1d1f]">Payment method</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon;
                const isSelected = selectedMethod === method.value;
                return (
                  <button
                    key={method.value}
                    type="button"
                    onClick={() => { setSelectedMethod(method.value); setPhoneError(null); }}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-xl border p-4 text-[13px] font-medium transition-all",
                      isSelected
                        ? "shadow-sm"
                        : "border-[rgba(0,0,0,0.10)] text-[rgba(0,0,0,0.55)] hover:border-[rgba(0,0,0,0.20)]",
                    )}
                    style={isSelected ? {
                      borderColor: method.brand.border,
                      backgroundColor: method.brand.bg,
                      color: method.brand.text,
                      boxShadow: `0 0 0 2px ${method.brand.border}22`,
                    } : undefined}
                  >
                    <Icon className={cn("h-7 w-auto", isSelected ? "" : "opacity-60")} />
                    {method.label}
                  </button>
                );
              })}
            </div>

            {requiresPhone && (
              <div className="mt-5">
                <label className="block text-[13px] font-medium text-[rgba(0,0,0,0.70)]">
                  Mobile number
                </label>
                <Input
                  type="tel"
                  placeholder="0771234567"
                  value={phone}
                  onChange={(e) => { setPhone(e.target.value); setPhoneError(null); }}
                  className="mt-1.5"
                />
                {phoneError && (
                  <p className="mt-1 text-[12px] text-red-500">{phoneError}</p>
                )}
                <p className="mt-1 text-[11px] text-[rgba(0,0,0,0.40)]">
                  Zimbabwean mobile number starting with 07, e.g. 0771234567
                </p>
              </div>
            )}
          </div>

          {(() => {
            const activeBrand = PAYMENT_METHODS.find((m) => m.value === selectedMethod)!.brand;
            return (
              <button
                type="submit"
                disabled={subscribe.isPending}
                className="inline-flex h-11 items-center justify-center rounded-lg px-8 text-[14px] font-semibold text-white transition-all disabled:opacity-60 w-full sm:w-auto"
                style={{ backgroundColor: activeBrand.btnBg }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = activeBrand.btnHover; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = activeBrand.btnBg; }}
              >
                {subscribe.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Initiating payment…
                  </>
                ) : (
                  `Pay $${plan.price.toFixed(2)}`
                )}
              </button>
            );
          })()}
        </form>

        <div className="rounded-2xl border border-[rgba(0,0,0,0.10)] bg-[#fafafa] p-6">
          <h2 className="text-[15px] font-semibold text-[#1d1d1f]">Order summary</h2>
          {isDowngrade && (
            <p className="mt-3 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-[12px] text-amber-800 leading-[1.5]">
              Your current {billingStatus!.plan_name} plan will be replaced immediately. Any remaining days are forfeited.
            </p>
          )}
          <div className="mt-4 flex items-center justify-between">
            <span className="text-[14px] text-[rgba(0,0,0,0.70)]">{plan.name} plan</span>
            <span className="text-[14px] font-semibold text-[#1d1d1f]">${plan.price.toFixed(2)}/mo</span>
          </div>
          <div className="mt-4 border-t border-[rgba(0,0,0,0.08)] pt-4">
            <ul className="flex flex-col gap-2">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6366f1]" />
                  <span className="text-[12px] text-[rgba(0,0,0,0.60)]">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="mt-4 w-full text-[rgba(0,0,0,0.45)]"
            onClick={() => router.push("/dashboard/billing")}
          >
            Change plan
          </Button>
        </div>
      </div>
    </div>
  );
}
