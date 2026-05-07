import type { LucideIcon } from "lucide-react";
import { BarChart3, Bot, Clock, Inbox, ShieldCheck, Tag } from "lucide-react";
import { features } from "../constants";

const iconMap: Record<string, LucideIcon> = { Bot, Inbox, Clock, Tag, BarChart3, ShieldCheck };

export function FeaturesSection() {
  return (
    <section id="features" className="bg-[#f5f5f7]">
      <div className="mx-auto max-w-[1200px] px-8 py-20">
        <div className="mb-12 max-w-[720px]">
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6366f1]">
            {features.kicker}
          </p>
          <h2 className="text-[48px] font-bold leading-[1.05] tracking-[-0.03em] text-[#1d1d1f]">
            {features.title}
          </h2>
          <p className="mt-5 max-w-[640px] text-[18px] leading-[1.6] text-[rgba(0,0,0,0.8)]">
            {features.lede}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.cards.map((card) => {
            const Icon = iconMap[card.icon] ?? Bot;
            return (
              <article key={card.title} className="group rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#ffffff] p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
                <div className="mb-6 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[#6366f1]/[0.08]">
                  <Icon className="h-[22px] w-[22px] text-[#6366f1]" strokeWidth={1.75} />
                </div>
                <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[rgba(0,0,0,0.48)]">{card.kicker}</div>
                <h3 className="mb-3 text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#1d1d1f]">{card.title}</h3>
                <p className="text-[15px] leading-[1.6] text-[rgba(0,0,0,0.8)]">{card.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
