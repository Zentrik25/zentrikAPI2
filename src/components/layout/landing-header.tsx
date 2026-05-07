"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { navLinks } from "@/features/landing/constants";

function scrollToId(id: string) {
  const el = document.getElementById(id.replace("#", ""));
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 64;
  window.scrollTo({ top, behavior: "smooth" });
}

export function LandingHeader() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[rgba(0,0,0,0.06)] bg-[rgba(255,255,255,0.8)] backdrop-blur-[20px] backdrop-saturate-[180%]">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-8">
        <Link
          href="/"
          className="text-[16px] font-semibold text-[#1d1d1f] no-underline tracking-[-0.32px]"
        >
          Zentrik
        </Link>

        <nav className="hidden gap-8 md:flex">
          {navLinks.map((link) => (
            <button
              key={link.href}
              type="button"
              onClick={() => scrollToId(link.href)}
              className="text-[13px] font-normal text-[rgba(0,0,0,0.48)] transition-colors hover:text-[#1d1d1f]"
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <Link
            href="/login"
            className="text-[13px] font-normal text-[rgba(0,0,0,0.48)] transition-colors hover:text-[#1d1d1f]"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="inline-flex h-9 items-center rounded-lg bg-[#1d1d1f] px-5 text-[13px] font-medium text-[#ffffff] no-underline transition-all hover:bg-[#1d1d1f]/85 hover:scale-[1.02]"
          >
            Get started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[rgba(0,0,0,0.48)] transition-colors hover:bg-[rgba(0,0,0,0.04)] hover:text-[#1d1d1f] md:hidden"
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {isOpen && (
          <div className="absolute inset-x-0 top-14 border-t border-[rgba(0,0,0,0.06)] bg-[rgba(255,255,255,0.95)] md:hidden">
            <div className="mx-auto max-w-[1200px] space-y-1 px-5 py-4">
              {navLinks.map((link) => (
                <button
                  key={link.href}
                  type="button"
                  onClick={() => { scrollToId(link.href); setIsOpen(false); }}
                  className="block w-full rounded-lg px-3 py-2.5 text-left text-[14px] text-[rgba(0,0,0,0.48)] transition-colors hover:bg-[rgba(0,0,0,0.04)] hover:text-[#1d1d1f]"
                >
                  {link.label}
                </button>
              ))}
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-[14px] text-[rgba(0,0,0,0.48)] transition-colors hover:bg-[rgba(0,0,0,0.04)] hover:text-[#1d1d1f]"
              >
                Sign in
              </Link>
              <div className="pt-2">
                <Link
                  href="/register"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#1d1d1f] text-[14px] font-medium text-[#ffffff]"
                >
                  Get started
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
