import { cn } from "@/lib/cn";
import { type LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-[rgba(0,0,0,0.12)] bg-[#fafafa] p-12 text-center",
        className,
      )}
    >
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[rgba(0,0,0,0.04)]">
          <Icon className="h-6 w-6 text-[rgba(0,0,0,0.35)]" />
        </div>
      )}
      <h3 className="mt-4 text-[22px] font-normal leading-[1.14] text-[#1d1d1f]">{title}</h3>
      {description && (
        <p className="mt-2 text-[14px] leading-[1.5] text-[rgba(0,0,0,0.48)]">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
