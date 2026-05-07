import { footer } from "@/features/landing/constants";

export function LandingFooter() {
  return (
    <footer className="border-t border-[rgba(0,0,0,0.06)] bg-[#f5f5f7]">
      <div className="mx-auto max-w-[1200px] px-8 pb-8 pt-16">
        <div className="mb-14 grid gap-10 sm:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <div className="inline-flex items-center gap-2 text-[19px] font-bold tracking-[-0.025em] text-[#1d1d1f]">
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-md bg-[#6366f1] text-[13px] font-bold text-[#ffffff]">Z</span>
              Zentrik
            </div>
            <p className="mt-4 max-w-[280px] text-[14px] leading-[1.5] text-[rgba(0,0,0,0.48)]">{footer.tagline}</p>
          </div>
          {footer.columns.map((col) => (
            <div key={col.title}>
              <div className="mb-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-[rgba(0,0,0,0.48)]">{col.title}</div>
              <ul className="flex flex-col gap-2.5">
                {col.items.map((item) => (
                  <li key={item}><span className="cursor-pointer text-[14px] text-[rgba(0,0,0,0.55)] transition-colors hover:text-[#1d1d1f]">{item}</span></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-center justify-between gap-4 border-t border-[rgba(0,0,0,0.06)] pt-6 sm:flex-row">
          <div className="text-[13px] text-[rgba(0,0,0,0.48)]">&copy; {new Date().getFullYear()} Zentrik Solutions. All rights reserved.</div>
          <div className="flex gap-6">
            {["Privacy", "Terms", "Security"].map((item) => (
              <span key={item} className="cursor-pointer text-[13px] text-[rgba(0,0,0,0.48)] transition-colors hover:text-[#1d1d1f]">{item}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
