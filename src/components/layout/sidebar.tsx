"use client";

import { cn } from "@/lib/cn";
import { useAuth } from "@/providers/auth-provider";
import {
  BarChart3,
  BookOpen,
  Bot,
  Building2,
  CreditCard,
  Inbox,
  MessageCircle,
  Rocket,
  Settings,
  Shield,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WorkspaceSwitcher } from "./workspace-switcher";

interface NavGroup {
  label: string;
  items: {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const navGroups: NavGroup[] = [
  {
    label: "Main",
    items: [
      { label: "Onboarding", href: "/dashboard/onboarding", icon: Rocket },
      { label: "WhatsApp", href: "/dashboard/whatsapp", icon: MessageCircle },
      { label: "Inbox", href: "/dashboard/inbox", icon: Inbox },
      { label: "Contacts", href: "/dashboard/contacts", icon: Users },
      { label: "Workspaces", href: "/dashboard/workspaces", icon: Building2 },
    ],
  },
  {
    label: "AI",
    items: [
      { label: "Agents", href: "/dashboard/agents", icon: Bot },
      { label: "Knowledge", href: "/dashboard/knowledge", icon: BookOpen },
      { label: "Guardrails", href: "/dashboard/guardrails", icon: Shield },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Usage", href: "/dashboard/usage", icon: BarChart3 },
      { label: "Billing", href: "/dashboard/billing", icon: CreditCard },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const { user } = useAuth();

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  }

  return (
    <div className="flex h-full flex-col bg-[#fafafa]">
      {onClose && (
        <div className="flex items-center justify-end p-3 lg:hidden">
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[rgba(0,0,0,0.55)] transition-colors hover:bg-[rgba(0,0,0,0.04)]"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Logo */}
      <div className="flex h-14 items-center gap-2.5 border-b border-[rgba(0,0,0,0.06)] px-4">
        <Link href="/" className="flex items-center gap-2 text-[16px] font-bold tracking-[-0.32px] text-[#1d1d1f] no-underline">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#6366f1] text-[12px] font-bold text-[#ffffff]">Z</span>
          Zentrik
        </Link>
      </div>

      <WorkspaceSwitcher />

      <nav className="flex-1 overflow-y-auto px-3 py-3">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-4">
            <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[rgba(0,0,0,0.35)]">
              {group.label}
            </p>
            {group.items.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium transition-colors",
                    active
                      ? "bg-[#6366f1]/[0.08] text-[#6366f1]"
                      : "text-[rgba(0,0,0,0.55)] hover:bg-[rgba(0,0,0,0.04)] hover:text-[#1d1d1f]",
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {user && (
        <div className="mt-auto border-t border-[rgba(0,0,0,0.06)] px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[rgba(0,0,0,0.06)]">
              <span className="text-[13px] font-medium text-[#1d1d1f]">
                {(user.name || user.email).charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-[#1d1d1f]">{user.name || user.email}</p>
              <p className="truncate text-[12px] text-[rgba(0,0,0,0.48)]">{user.email}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-56 lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:z-30 border-r border-[rgba(0,0,0,0.06)]">
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-[rgba(0,0,0,0.3)]" onClick={onClose} />
          <aside className="absolute inset-y-0 left-0 w-64 max-w-[80vw] flex flex-col border-r border-[rgba(0,0,0,0.06)]">
            <SidebarContent onClose={onClose} />
          </aside>
        </div>
      )}
    </>
  );
}
