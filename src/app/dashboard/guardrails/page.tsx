import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Plus, Shield } from "lucide-react";

export default function GuardrailsPage() {
  return (
    <div>
      <PageHeader
        title="Guardrails"
        description="Configure safety rules and content policies."
        actions={
          <Button size="pill">
            <Plus className="h-4 w-4" />
            New Rule
          </Button>
        }
      />
      <EmptyState
        icon={Shield}
        title="No guardrails configured"
        description="Create safety rules to control your agents' behaviour and outputs."
        action={
          <Button size="pill">
            <Plus className="h-4 w-4" />
            Create Rule
          </Button>
        }
      />
    </div>
  );
}
