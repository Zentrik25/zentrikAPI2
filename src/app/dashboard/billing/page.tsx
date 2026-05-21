"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { PlanBadge } from "@/components/billing/plan-badge";
import { useBillingPlans, useBillingStatus } from "@/features/billing/hooks/use-billing";
import type { BillingPlan } from "@/features/billing/types";
import { Check, CreditCard, Loader2 } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";

function PlanCard({
  plan,
  isCurrentPlan,
  isMostPopular,
  currentPlanPrice,
}: {
  plan: BillingPlan;
  isCurrentPlan: boolean;
  isMostPopular: boolean;
  currentPlanPrice?: number;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col rounded-2xl border bg-white p-6",
        isMostPopular
          ? "border-[#6366f1] shadow-[0_0_0_2px_rgba(99,102,241,0.25)]"
          : "border-[rgba(0,0,0,0.10)]",
      )}
    >
      {isMostPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="rounded-full bg-[#6366f1] px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
            Most Popular
          </span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <h3 className="text-[18px] font-semibold text-[#1d1d1f]">{plan.name}</h3>
        {isCurrentPlan && <PlanBadge slug={plan.slug} />}
      </div>

      <div className="mt-4 flex items-end gap-1">
        <span className="text-[40px] font-bold leading-none text-[#1d1d1f]">
          ${plan.price === 0 ? "0" : plan.price.toFixed(2)}
        </span>
        <span className="mb-1.5 text-[14px] text-[rgba(0,0,0,0.45)]">/month</span>
      </div>

      {plan.description && (
        <p className="mt-2 text-[13px] leading-[1.5] text-[rgba(0,0,0,0.55)]">{plan.description}</p>
      )}

      <ul className="mt-6 flex flex-col gap-2.5">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#6366f1]" />
            <span className="text-[13px] text-[rgba(0,0,0,0.70)]">{feature}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-6">
        {isCurrentPlan ? (
          <Button variant="outline" className="w-full" disabled>
            Current plan
          </Button>
        ) : plan.is_free ? (
          <Button variant="outline" className="w-full" disabled>
            Free plan
          </Button>
        ) : (
          <Button
            className="w-full"
            variant={currentPlanPrice !== undefined && plan.price < currentPlanPrice ? "outline" : "default"}
            asChild
          >
            <Link href={`/dashboard/billing/checkout?plan=${plan.slug}`}>
              {currentPlanPrice !== undefined && plan.price < currentPlanPrice
                ? `Downgrade to ${plan.name} — $${plan.price.toFixed(0)}/mo`
                : `Upgrade to ${plan.name} — $${plan.price.toFixed(0)}/mo`}
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}

function PlanCardSkeleton() {
  return (
    <div className="flex flex-col rounded-2xl border border-[rgba(0,0,0,0.10)] bg-white p-6">
      <div className="h-6 w-24 rounded-md bg-[rgba(0,0,0,0.06)] animate-pulse" />
      <div className="mt-4 h-10 w-32 rounded-md bg-[rgba(0,0,0,0.06)] animate-pulse" />
      <div className="mt-6 flex flex-col gap-2.5">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-4 w-full rounded-md bg-[rgba(0,0,0,0.06)] animate-pulse" />
        ))}
      </div>
      <div className="mt-auto pt-6">
        <div className="h-10 w-full rounded-lg bg-[rgba(0,0,0,0.06)] animate-pulse" />
      </div>
    </div>
  );
}

export default function BillingPage() {
  const { data: plans, isLoading: plansLoading } = useBillingPlans();
  const { data: status, isLoading: statusLoading } = useBillingStatus();

  const isLoading = plansLoading || statusLoading;

  return (
    <div>
      <PageHeader
        title="Billing"
        description="Choose the plan that works best for your business."
      />

      {status && !statusLoading && (
        <div className="mb-8 flex items-center gap-3 rounded-xl border border-[rgba(0,0,0,0.08)] bg-[#fafafa] p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(99,102,241,0.10)]">
            <CreditCard className="h-4 w-4 text-[#6366f1]" />
          </div>
          <div>
            <p className="text-[13px] font-medium text-[#1d1d1f]">
              Current plan: <PlanBadge slug={status.plan_slug} className="ml-1" />
            </p>
            {status.is_free ? (
              <p className="text-[12px] text-[rgba(0,0,0,0.45)]">No expiry — upgrade anytime</p>
            ) : status.expires_at ? (
              <p className="text-[12px] text-[rgba(0,0,0,0.45)]">
                {status.days_remaining != null && status.days_remaining > 0
                  ? `${status.days_remaining} days remaining`
                  : "Expired"}
              </p>
            ) : null}
          </div>
        </div>
      )}

      {isLoading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => <PlanCardSkeleton key={i} />)}
        </div>
      )}

      {!isLoading && plans && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              isCurrentPlan={status?.plan_slug === plan.slug}
              isMostPopular={plan.slug === "pro"}
              currentPlanPrice={status?.price}
            />
          ))}
        </div>
      )}

      {!isLoading && !plans?.length && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[rgba(0,0,0,0.25)]" />
        </div>
      )}
    </div>
  );
}
