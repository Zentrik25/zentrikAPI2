import { ArrowRight } from "lucide-react";
import { integrations } from "../constants";

export function IntegrationsSection() {
  return (
    <section id="integrations" className="bg-[#ffffff]">
      <div className="mx-auto max-w-[1200px] px-8 py-20">
        <div className="grid items-center gap-20 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6366f1]">Integrations</p>
            <h2 className="text-[44px] font-bold leading-[1.05] tracking-[-0.03em] text-[#1d1d1f]">
              Plays well with the tools you already pay for.
            </h2>
            <p className="mt-5 max-w-lg text-[18px] leading-[1.6] text-[rgba(0,0,0,0.8)]">
              Push contacts to your CRM. Trigger payments from a chat. Sync orders to Shopify. Native, two-way, no Zapier required.
            </p>
            <span className="mt-7 inline-flex cursor-pointer items-center gap-1.5 text-[14px] font-semibold text-[#6366f1]">
              Browse all 32 integrations <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} />
            </span>
          </div>

          <div className="grid grid-cols-4 gap-3">
            {integrations.map((item) => (
              <div key={item.name} className="flex flex-col items-center rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#f5f5f7] p-5 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_40px_rgba(0,0,0,0.06)]">
                <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#ffffff] text-base font-bold text-[#1d1d1f]">{item.name[0]}</div>
                <div className="text-[13px] font-semibold text-[rgba(0,0,0,0.8)] tracking-tight">{item.name}</div>
                <div className="mt-0.5 text-[11px] text-[rgba(0,0,0,0.48)]">{item.tag}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
