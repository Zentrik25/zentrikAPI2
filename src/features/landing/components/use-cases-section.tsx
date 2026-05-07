"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useCases } from "../constants";

export function UseCasesSection() {
  const [active, setActive] = useState(0);
  const current = useCases.industries[active];

  return (
    <section id="customers" className="bg-[#f5f5f7]">
      <div className="mx-auto max-w-[1200px] px-8 py-20">
        <div className="mb-12 max-w-[720px]">
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6366f1]">{useCases.kicker}</p>
          <h2 className="text-[48px] font-bold leading-[1.05] tracking-[-0.03em] text-[#1d1d1f]">{useCases.title}</h2>
          <p className="mt-5 max-w-[640px] text-[18px] leading-[1.6] text-[rgba(0,0,0,0.8)]">{useCases.lede}</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
          <div className="flex flex-col gap-1">
            {useCases.industries.map((ind, i) => (
              <button
                key={ind.industry}
                type="button"
                onClick={() => setActive(i)}
                className={`rounded-lg px-5 py-[18px] text-left text-[16px] tracking-[-0.012em] transition-all duration-150 ${
                  i === active
                    ? "border border-[#6366f1]/20 bg-[#6366f1]/[0.06] font-semibold text-[#1d1d1f]"
                    : "border border-transparent bg-transparent font-medium text-[rgba(0,0,0,0.48)] hover:text-[#1d1d1f]"
                }`}
              >
                {ind.industry}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#ffffff] p-10 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6366f1]">{current.industry}</div>
            <h3 className="max-w-[560px] text-[36px] font-semibold leading-[1.12] tracking-[-0.022em] text-[#1d1d1f]">{current.headline}</h3>
            <div className="mt-9 grid gap-3.5 sm:grid-cols-3">
              {current.examples.map((example) => (
                <div key={example} className="flex items-center gap-2.5 rounded-lg border border-[rgba(0,0,0,0.06)] bg-[#f5f5f7] px-5 py-[18px] text-[14px] font-medium text-[rgba(0,0,0,0.7)]">
                  <Check className="h-4 w-4 shrink-0 text-[#6366f1]" strokeWidth={2.4} /> {example}
                </div>
              ))}
            </div>
            <div className="mt-10 flex items-center justify-between border-t border-[rgba(0,0,0,0.06)] pt-6">
              <div className="text-[14px] text-[rgba(0,0,0,0.48)]">Template included on every plan.</div>
              <span className="inline-flex cursor-pointer items-center gap-1.5 text-[14px] font-semibold text-[#6366f1]">
                See template <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
