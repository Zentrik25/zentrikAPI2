import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

interface QuickActionCardProps {
  icon: LucideIcon;
  label: string;
  description: string;
  href: string;
  disabled?: boolean;
}

export function QuickActionCard({ icon: Icon, label, description, href, disabled }: QuickActionCardProps) {
  const inner = (
    <div
      className={cn(
        "dashboard-panel p-5 hover:border-[#6366f1]/40 transition-colors",
        disabled && "opacity-40 cursor-not-allowed",
      )}
    >
      <Icon className="h-5 w-5 text-[#6366f1]" />
      <p className="mt-3 text-[14px] font-semibold text-[#1d1d1f]">{label}</p>
      <p className="mt-0.5 text-[12px] text-muted-foreground">{description}</p>
    </div>
  );

  if (disabled) return <div>{inner}</div>;
  return <Link href={href}>{inner}</Link>;
}
