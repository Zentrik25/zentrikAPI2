import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your account and workspace preferences."
      />
      <EmptyState
        icon={Settings}
        title="Workspace settings"
        description="Configure your workspace settings and preferences here."
      />
    </div>
  );
}
