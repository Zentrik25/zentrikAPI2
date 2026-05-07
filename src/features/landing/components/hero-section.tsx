"use client";

import { ArrowRight, Check, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { hero, heroChatScript } from "../constants";

interface ChatMessage {
  side: "in" | "out";
  text: string;
  who?: string;
  auto?: boolean;
  delay: number;
}

function ChatBubble({ msg }: { msg: ChatMessage }) {
  const isOut = msg.side === "out";
  return (
    <div className="flex flex-col" style={{ alignItems: isOut ? "flex-end" : "flex-start", animation: "zk-bubble-in 320ms cubic-bezier(0.2,0,0,1)" }}>
      {!isOut && msg.who && <div className="px-3 pb-0.5 text-[11px] font-semibold text-[#54656f]">{msg.who}</div>}
      <div className="relative max-w-[78%] rounded-lg px-[11px] py-[7px] pb-2 text-[14.5px] leading-[1.34] break-words" style={{ background: isOut ? "#d9fdd3" : "#fff", color: "#111b21", boxShadow: "0 1px 0.5px rgba(0,0,0,0.13)" }}>
        <div>{msg.text}</div>
        <div className="mt-0.5 flex items-center justify-end gap-1 text-[10.5px] text-[#667781]">
          {msg.auto && <span className="rounded px-1.5 py-px text-[9.5px] font-semibold uppercase tracking-[0.04em] bg-[rgba(0,113,227,0.10)] text-[#0071e3]">Auto</span>}
          <span>14:32</span>
          {isOut && (
            <svg width="14" height="10" viewBox="0 0 16 11" fill="none">
              <path d="M11.071 0.653c-.207-.211-.516-.211-.723 0L5.516 5.546l-.793-.793a.5.5 0 0 0-.71.706l1.146 1.147c.207.211.516.211.723 0L11.071 1.36c.207-.21.207-.495 0-.706z" fill="#53bdeb"/>
              <path d="M15.071 0.653c-.207-.211-.516-.211-.723 0L9.516 5.546l-.297-.297a.5.5 0 0 0-.71.706l.65.651c.207.211.516.211.723 0L15.071 1.36c.207-.21.207-.495 0-.706z" fill="#53bdeb"/>
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div className="self-end flex gap-1 rounded-lg bg-[#ffffff] px-3.5 py-2.5" style={{ boxShadow: "0 1px 0.5px rgba(0,0,0,0.13)", animation: "zk-bubble-in 240ms cubic-bezier(0.2,0,0,1)" }}>
      {[0,1,2].map((i) => <span key={i} className="block h-1.5 w-1.5 rounded-full bg-[#8696a0]" style={{ animation: `zk-typing 1.2s ${i * 0.15}s infinite ease-in-out` }} />)}
    </div>
  );
}

function useChatLoop() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typing, setTyping] = useState(false);
  const idxRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    let cancelled = false;
    const tick = () => {
      if (cancelled) return;
      const i = idxRef.current;
      if (i >= heroChatScript.length) { timeoutRef.current = setTimeout(() => { if (cancelled) return; idxRef.current = 0; setMessages([]); tick(); }, 2200); return; }
      const msg = heroChatScript[i];
      timeoutRef.current = setTimeout(() => {
        if (cancelled) return;
        if (msg.side === "out") {
          setTyping(true);
          timeoutRef.current = setTimeout(() => { if (cancelled) return; setTyping(false); setMessages((prev) => [...prev, msg]); idxRef.current = i + 1; tick(); }, 900);
        } else { setMessages((prev) => [...prev, msg]); idxRef.current = i + 1; tick(); }
      }, msg.delay);
    };
    tick();
    return () => { cancelled = true; if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  }, []);
  return { messages, typing };
}

export function HeroSection() {
  const { messages, typing } = useChatLoop();

  return (
    <section className="relative overflow-hidden bg-[#ffffff]">
      <div className="pointer-events-none absolute right-0 top-0 h-full w-1/2" style={{ background: "radial-gradient(ellipse 70% 70% at 70% 30%, rgba(99,102,241,0.06), transparent 70%)" }} />

      <div className="relative mx-auto grid max-w-[1200px] items-center gap-16 px-8 pb-16 pt-20 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[rgba(0,0,0,0.08)] bg-[rgba(0,0,0,0.03)] px-4 py-1.5 text-[13px] font-medium text-[rgba(0,0,0,0.48)]">
            <span className="h-2 w-2 rounded-full bg-[#34c759] shadow-[0_0_10px_rgba(52,199,89,0.4)]" />
            {hero.eyebrow}
          </div>

          <h1 className="max-w-2xl text-[64px] font-bold leading-[1.02] tracking-[-0.04em] text-[#1d1d1f]">
            {hero.headline}
          </h1>
          <p className="mt-6 max-w-[520px] text-[18px] leading-[1.6] text-[rgba(0,0,0,0.8)]">
            {hero.subtitle}
          </p>
          <p className="mt-4 max-w-[520px] text-[15px] leading-[1.5] text-[rgba(0,0,0,0.55)]">
            {hero.subtext}
          </p>

          <div className="mt-10 flex gap-3">
            <Link href={hero.primaryCta.href} className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#1d1d1f] px-6 text-[15px] font-semibold text-[#ffffff] no-underline transition-all hover:bg-[#1d1d1f]/85 hover:scale-[1.02]">
              {hero.primaryCta.label} <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
            <Link href={hero.secondaryCta.href} className="inline-flex h-12 items-center gap-2 rounded-lg border border-[rgba(0,0,0,0.10)] bg-transparent px-6 text-[15px] font-medium text-[rgba(0,0,0,0.7)] no-underline transition-all hover:bg-[rgba(0,0,0,0.03)] hover:text-[#1d1d1f]">
              <Play className="h-4 w-4" strokeWidth={2} /> {hero.secondaryCta.label}
            </Link>
          </div>

          <div className="mt-8 flex gap-6 text-[13px] text-[rgba(0,0,0,0.48)]">
            {hero.trustBadges.map((badge) => (
              <span key={badge} className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#34c759]" strokeWidth={2.5} /> {badge}
              </span>
            ))}
          </div>
        </div>

        <div className="relative flex justify-center">
          <div className="h-[640px] w-[320px] rounded-[44px] bg-[#1d1d1f] p-2.5 shadow-[0_40px_100px_rgba(0,0,0,0.15)]">
            <div className="relative h-full w-full overflow-hidden rounded-[36px] bg-[#efeae2]">
              <div className="absolute top-2 left-1/2 z-10 h-[26px] w-[100px] -translate-x-1/2 rounded-[14px] bg-[#1d1d1f]" />
              <div className="flex h-full flex-col">
                <div className="flex h-11 shrink-0 items-center justify-between bg-[#075e54] px-[22px] pt-3.5 text-[12px] font-semibold text-[#ffffff]">
                  <span>14:32</span>
                  <span className="inline-flex items-end gap-[1.5px]">{[3,5,7,9].map((h) => <span key={h} className="block w-[2.5px] rounded-[0.5px] bg-[#ffffff]" style={{ height: h }} />)}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2.5 bg-[#075e54] px-3 pb-2.5 pt-1.5 text-[#ffffff]">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#cfd8dc] text-[14px] font-semibold text-[#37474f]">HB</div>
                  <div className="flex-1"><div className="text-[15px] font-medium leading-[1.1]">Heritage Boutique</div><div className="text-[11px] opacity-85">online · auto-reply on</div></div>
                </div>
                <div className="flex flex-1 flex-col gap-1.5 overflow-hidden px-2.5 py-3" style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.04) 1px, transparent 1px)", backgroundSize: "14px 14px" }}>
                  {messages.map((m, i) => <ChatBubble key={i} msg={m} />)}
                  {typing && <TypingDots />}
                </div>
                <div className="flex shrink-0 items-center gap-1.5 bg-[#f0f2f5] px-2.5 pb-3.5 pt-2">
                  <div className="flex h-9 flex-1 items-center rounded-[18px] bg-[#ffffff] px-3.5 text-[13px] text-[#8696a0]">Message</div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#075e54]">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.5 11.5a8.5 8.5 0 1 1-15.6-4.7L3 21l5-1.4a8.5 8.5 0 0 0 12.5-8.1z"/></svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Phone caption */}
          <div className="mt-6 text-center">
            <p className="text-[13px] font-medium text-[rgba(0,0,0,0.48)]">This is what your customers experience:</p>
            <p className="mt-1 text-[13px] font-semibold text-[#1d1d1f]">Replies in under a second. Every time.</p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes zk-bubble-in { from { opacity: 0; transform: translateY(8px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes zk-typing { 0%,60%,100% { transform: translateY(0); opacity: 0.5; } 30% { transform: translateY(-4px); opacity: 1; } }
      `}</style>
    </section>
  );
}
