import { testimonials } from "../constants";

export function TestimonialsSection() {
  return (
    <section className="bg-[#f5f5f7]">
      <div className="mx-auto max-w-[1200px] px-8 py-20">
        <div className="mb-12">
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6366f1]">Customers</p>
          <h2 className="text-[48px] font-bold leading-[1.05] tracking-[-0.03em] text-[#1d1d1f]">
            The teams running on Zentrik.
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure
              key={t.author}
              className={`flex min-h-[320px] flex-col rounded-xl p-8 ${
                t.featured
                  ? "bg-[#1d1d1f] text-[#ffffff] shadow-[0_20px_60px_rgba(0,0,0,0.12)]"
                  : "border border-[rgba(0,0,0,0.06)] bg-[#ffffff] text-[#1d1d1f] shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
              }`}
            >
              <div className="mb-5 text-[12px] font-semibold uppercase tracking-[0.1em] text-[#6366f1]">
                {t.metric}
              </div>
              <blockquote className={`flex-1 text-[17px] leading-[1.47] tracking-[-0.374px] ${t.featured ? "text-[rgba(255,255,255,0.8)]" : "text-[rgba(0,0,0,0.8)]"}`}>
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <figcaption className={`mt-7 flex items-center gap-3 border-t pt-5 ${t.featured ? "border-[rgba(255,255,255,0.10)]" : "border-[rgba(0,0,0,0.06)]"}`}>
                <div className={`flex h-9 w-9 items-center justify-center rounded-full text-[13px] font-semibold ${t.featured ? "bg-[rgba(255,255,255,0.12)] text-[#ffffff]" : "bg-[#f5f5f7] text-[#1d1d1f]"}`}>
                  {t.author[0]}
                </div>
                <div>
                  <div className="text-[14px] font-semibold">{t.author}</div>
                  <div className={`text-[12px] ${t.featured ? "text-[rgba(255,255,255,0.5)]" : "text-[rgba(0,0,0,0.48)]"}`}>{t.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
