"use client";

import { useEffect, useRef, useState } from "react";
import { stats } from "../constants";

function CountUp({ to, decimals = 0, suffix = "", duration = 1400 }: { to: number; decimals?: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current; if (!el) return;
    const start = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const t0 = performance.now();
      const tick = (now: number) => { const t = Math.min(1, (now - t0) / duration); const eased = 1 - Math.pow(1 - t, 3); setVal(to * eased); if (t < 1) requestAnimationFrame(tick); else setVal(to); };
      requestAnimationFrame(tick);
    };
    if (typeof IntersectionObserver === "undefined") { start(); return; }
    const io = new IntersectionObserver((entries) => { entries.forEach((e) => { if (e.isIntersecting) { start(); io.disconnect(); } }); }, { threshold: 0.4 });
    io.observe(el); return () => io.disconnect();
  }, [to, duration]);

  return (
    <span ref={ref} className="inline-block text-[56px] font-bold leading-none tracking-[-0.035em] tabular-nums">
      {val.toFixed(decimals)}{suffix}
    </span>
  );
}

export function StatsBand() {
  return (
    <section className="bg-[#ffffff]">
      <div className="mx-auto max-w-[1200px] px-8 py-16">
        <div className="grid gap-10 sm:grid-cols-4">
          {stats.map((s, i) => (
            <div key={s.label}>
              <div className={i === 0 ? "text-[#6366f1]" : "text-[#1d1d1f]"}>
                <CountUp to={s.to} decimals={s.decimals} suffix={s.suffix} duration={1500 + i * 200} />
              </div>
              <div className="mt-3 max-w-[200px] text-[14px] text-[rgba(0,0,0,0.48)]">{s.label}</div>
            </div>
          ))}
        </div>
        <p className="mt-12 text-center text-[15px] font-medium text-[rgba(0,0,0,0.48)]">
          Most customers get a reply before they can switch apps.
        </p>
      </div>
    </section>
  );
}
