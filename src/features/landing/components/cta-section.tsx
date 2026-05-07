import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { finalCta } from "../constants";

export function CtaSection() {
  return (
    <section className="relative overflow-hidden bg-[#ffffff]">
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 50% at 50% 100%, rgba(99,102,241,0.06), transparent 70%)" }} />
      <div className="relative mx-auto max-w-[880px] px-8 py-24 text-center">
        <h2 className="text-[64px] font-bold leading-[1.02] tracking-[-0.035em] text-[#1d1d1f]">{finalCta.headline}</h2>
        <p className="mx-auto mt-6 max-w-[540px] text-[19px] leading-[1.6] text-[rgba(0,0,0,0.8)]">{finalCta.subtitle}</p>
        <div className="mt-10 flex justify-center gap-3">
          <Link href={finalCta.primaryCta.href} className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#1d1d1f] px-6 text-[15px] font-semibold text-[#ffffff] no-underline transition-all hover:bg-[#1d1d1f]/85 hover:scale-[1.02]">
            {finalCta.primaryCta.label} <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Link>
          <Link href={finalCta.secondaryCta.href} className="inline-flex h-12 items-center rounded-lg border border-[rgba(0,0,0,0.10)] bg-transparent px-6 text-[15px] font-medium text-[rgba(0,0,0,0.7)] no-underline transition-all hover:bg-[rgba(0,0,0,0.03)] hover:text-[#1d1d1f]">
            {finalCta.secondaryCta.label}
          </Link>
        </div>
        <div className="mt-7 text-[13px] text-[rgba(0,0,0,0.48)]">{finalCta.footnote}</div>
      </div>
    </section>
  );
}
