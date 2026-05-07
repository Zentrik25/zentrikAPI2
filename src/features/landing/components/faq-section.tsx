"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { faqs } from "../constants";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="bg-[#f5f5f7]">
      <div className="mx-auto max-w-[880px] px-8 py-20">
        <div className="mb-12 text-center">
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6366f1]">FAQ</p>
          <h2 className="text-[44px] font-bold leading-[1.05] tracking-[-0.03em] text-[#1d1d1f]">Questions, answered.</h2>
        </div>

        <div className="rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#ffffff] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          {faqs.map((faq, i) => (
            <div key={i} className={i > 0 ? "border-t border-[rgba(0,0,0,0.06)]" : ""}>
              <button
                type="button"
                onClick={() => setOpenIndex(openIndex === i ? -1 : i)}
                className="flex w-full items-center justify-between gap-4 px-6 py-[22px] text-left text-[#1d1d1f]"
              >
                <span className="text-[17px] font-semibold tracking-[-0.012em]">{faq.q}</span>
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${openIndex === i ? "bg-[#1d1d1f] text-[#ffffff]" : "bg-[#f5f5f7] text-[rgba(0,0,0,0.48)]"}`}>
                  {openIndex === i ? <Minus className="h-3.5 w-3.5" strokeWidth={2.5} /> : <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />}
                </span>
              </button>
              {openIndex === i && (
                <div className="max-w-[700px] px-6 pb-6 text-[16px] leading-[1.6] text-[rgba(0,0,0,0.8)]">{faq.a}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
