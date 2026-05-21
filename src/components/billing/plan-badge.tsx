import { cn } from "@/lib/cn";

const STYLES: Record<string, string> = {
  free: "bg-[rgba(0,0,0,0.06)] text-[rgba(0,0,0,0.55)]",
  starter: "bg-[rgba(99,102,241,0.12)] text-[#4f46e5]",
  pro: "bg-[rgba(234,179,8,0.15)] text-[#a16207]",
};

const LABELS: Record<string, string> = {
  free: "Free",
  starter: "Starter",
  pro: "Pro",
};

export function PlanBadge({ slug, className }: { slug: string; className?: string }) {
  const style = STYLES[slug] ?? STYLES.free;
  const label = LABELS[slug] ?? slug;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium leading-none",
        style,
        className,
      )}
    >
      {label}
    </span>
  );
}
