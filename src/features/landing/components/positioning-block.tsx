import { positioning } from "../constants";

export function PositioningBlock() {
  return (
    <section className="bg-[#f5f5f7]">
      <div className="mx-auto max-w-[880px] px-8 py-20 text-center">
        <h2 className="text-[40px] font-bold leading-[1.10] tracking-[-0.03em] text-[#1d1d1f]">
          {positioning.headline}
        </h2>
        <p className="mx-auto mt-4 max-w-[600px] text-[19px] leading-[1.6] text-[rgba(0,0,0,0.6)]">
          {positioning.body}
        </p>
      </div>
    </section>
  );
}
