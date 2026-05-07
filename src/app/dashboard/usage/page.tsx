import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { BarChart3 } from "lucide-react";

export default function UsagePage() {
  return (
    <div>
      <PageHeader
        title="Usage"
        description="Monitor your API usage, costs, and activity."
      />
      <EmptyState
        icon={BarChart3}
        title="No usage data yet"
        description="Usage metrics will appear here once you start using the platform."
      />
    </div>
  );
}
