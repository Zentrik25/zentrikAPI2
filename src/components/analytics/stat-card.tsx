import { Skeleton } from "@/components/ui/skeleton";

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  loading?: boolean;
}

export function StatCard({ label, value, sub, loading }: StatCardProps) {
  return (
    <div className="dashboard-panel p-6">
      <p className="type-micro text-muted-foreground">{label}</p>
      {loading ? (
        <Skeleton className="mt-2 h-7 w-24" />
      ) : (
        <p className="mt-2 text-[28px] font-semibold text-[#1d1d1f]">{value}</p>
      )}
      {sub && !loading && (
        <p className="mt-1 text-[12px] text-muted-foreground">{sub}</p>
      )}
    </div>
  );
}
