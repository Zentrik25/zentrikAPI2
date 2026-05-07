import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { LayoutDashboard } from "lucide-react";

export default function DashboardPage() {
  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Overview of your workspace activity and metrics."
      />
      <EmptyState
        icon={LayoutDashboard}
        title="Welcome to your dashboard"
        description="Here you'll find a summary of your workspace activity once you get started."
      />
    </div>
  );
}
