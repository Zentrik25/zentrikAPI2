"use client";

import { useAuth } from "@/providers/auth-provider";
import { ChevronDown, CircleUser } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export function UserMenu() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-8 items-center gap-1.5 rounded-lg px-3 text-[14px] text-[rgba(0,0,0,0.7)] transition-colors hover:bg-[rgba(0,0,0,0.04)] hover:text-[#1d1d1f]"
      >
        <CircleUser className="h-4 w-4" />
        <ChevronDown className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-[rgba(0,0,0,0.06)] bg-[#ffffff] p-2 shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
            <div className="border-b border-[rgba(0,0,0,0.06)] px-3 py-2">
              <p className="text-[14px] font-medium text-[#1d1d1f]">{user.name || user.email}</p>
              <p className="text-[12px] text-[rgba(0,0,0,0.48)]">{user.email}</p>
            </div>
            <div className="mt-1">
              <Link
                href="/dashboard/settings"
                onClick={() => setIsOpen(false)}
                className="block w-full rounded-lg px-3 py-2 text-left text-[14px] text-[rgba(0,0,0,0.7)] transition-colors hover:bg-[rgba(0,0,0,0.04)] hover:text-[#1d1d1f]"
              >
                Settings
              </Link>
              <button
                type="button"
                onClick={() => { setIsOpen(false); void logout(); }}
                className="block w-full rounded-lg px-3 py-2 text-left text-[14px] text-[rgba(0,0,0,0.7)] transition-colors hover:bg-[rgba(0,0,0,0.04)] hover:text-[#1d1d1f]"
              >
                Sign out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
