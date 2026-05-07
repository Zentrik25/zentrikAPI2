import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { howItWorks } from "../constants";

export function HowItWorksSection() {
  return (
    <section id="how" className="bg-[#ffffff]">
      <div className="mx-auto grid max-w-[1200px] gap-20 px-8 py-20 lg:grid-cols-[1fr_1.4fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6366f1]">
            {howItWorks.kicker}
          </p>
          <h2 className="text-[56px] font-bold leading-[1.02] tracking-[-0.035em] text-[#1d1d1f]">
            {howItWorks.title}
          </h2>
          <p className="mt-6 mb-10 max-w-md text-[18px] leading-[1.6] text-[rgba(0,0,0,0.8)]">
            {howItWorks.lede}
          </p>
          <Link
            href={howItWorks.cta.href}
            className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#1d1d1f] px-6 text-[15px] font-semibold text-[#ffffff] no-underline transition-all hover:bg-[#1d1d1f]/85 hover:scale-[1.02]"
          >
            {howItWorks.cta.label} <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </div>

        <div>
          {howItWorks.steps.map((step, i) => (
            <div key={step.n} className={`grid grid-cols-[64px_1fr] gap-5 py-8 ${i > 0 ? "border-t border-[rgba(0,0,0,0.06)]" : ""}`}>
              <div className="text-[14px] font-semibold tracking-[0.05em] text-[#6366f1] tabular-nums">{step.n}</div>
              <div>
                <h3 className="mb-2 text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#1d1d1f]">{step.title}</h3>
                <p className="max-w-[520px] text-[16px] leading-[1.6] text-[rgba(0,0,0,0.8)]">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
