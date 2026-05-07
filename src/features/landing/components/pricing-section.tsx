import { Check } from "lucide-react";
import Link from "next/link";
import { pricing } from "../constants";

export function PricingSection() {
  return (
    <section id="pricing" className="bg-[#ffffff]">
      <div className="mx-auto max-w-[1200px] px-8 py-20">
        <div className="mx-auto mb-12 max-w-[720px] text-center">
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6366f1]">{pricing.kicker}</p>
          <h2 className="text-[48px] font-bold leading-[1.05] tracking-[-0.03em] text-[#1d1d1f]">{pricing.title}</h2>
          <p className="mx-auto mt-5 max-w-[640px] text-[18px] leading-[1.6] text-[rgba(0,0,0,0.8)]">{pricing.lede}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {pricing.plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex h-full flex-col rounded-xl p-9 ${
                plan.featured
                  ? "bg-[#1d1d1f] text-[#ffffff] shadow-[0_20px_60px_rgba(0,0,0,0.15)]"
                  : "border border-[rgba(0,0,0,0.06)] bg-[#f5f5f7] text-[#1d1d1f]"
              }`}
            >
              {plan.featured && (
                <span className="absolute right-4 top-4 rounded-full bg-[rgba(255,255,255,0.14)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[rgba(255,255,255,0.8)]">
                  Most popular
                </span>
              )}
              <div className="mb-1.5 text-[14px] font-semibold">{plan.name}</div>
              <p className={`min-h-[42px] text-[14px] ${plan.featured ? "text-[rgba(255,255,255,0.5)]" : "text-[rgba(0,0,0,0.48)]"}`}>{plan.tagline}</p>
              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="text-[60px] font-bold leading-none tracking-[-0.035em] tabular-nums">${plan.price}</span>
                <span className={`text-[14px] ${plan.featured ? "text-[rgba(255,255,255,0.4)]" : "text-[rgba(0,0,0,0.48)]"}`}>/ month</span>
              </div>
              <div className="mt-6">
                <Link
                  href="/register"
                  className={`flex h-11 w-full items-center justify-center rounded-lg text-[15px] font-semibold transition-all hover:scale-[1.01] ${
                    plan.featured
                      ? "bg-[#ffffff] text-[#1d1d1f] hover:bg-[#ffffff]/90"
                      : "bg-[#1d1d1f] text-[#ffffff] hover:bg-[#1d1d1f]/85"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
              <ul className="mt-8 flex flex-col gap-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[14px] leading-[1.4]">
                    <Check className={`mt-0.5 h-4 w-4 shrink-0 text-[#6366f1]`} strokeWidth={2.4} />
                    <span className={plan.featured ? "text-[rgba(255,255,255,0.7)]" : "text-[rgba(0,0,0,0.7)]"}>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-9 text-center text-[13px] text-[rgba(0,0,0,0.48)]">{pricing.footnote}</p>
      </div>
    </section>
  );
}
