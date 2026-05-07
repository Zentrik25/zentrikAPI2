import { logoStrip } from "../constants";

export function LogoStrip() {
  return (
    <section className="border-y border-[rgba(0,0,0,0.06)] bg-[#f5f5f7]">
      <div className="mx-auto max-w-[1200px] px-8 py-9">
        <p className="mb-6 text-center text-[13px] font-medium text-[rgba(0,0,0,0.48)]">
          {logoStrip.subtitle}
        </p>
        <div className="grid grid-cols-3 gap-6 sm:grid-cols-6">
          {logoStrip.logos.map((name, i) => (
            <div
              key={name}
              className="text-center text-[15px] font-semibold text-[rgba(0,0,0,0.3)]"
              style={{ fontFamily: i % 2 ? "Georgia, serif" : undefined, fontStyle: i % 3 === 0 ? "italic" : "normal" }}
            >
              {name}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
