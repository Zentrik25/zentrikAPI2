import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { CreditCard } from "lucide-react";

export default function BillingPage() {
  return (
    <div>
      <PageHeader
        title="Billing"
        description="Manage your subscription, payment methods, and invoices."
      />
      <EmptyState
        icon={CreditCard}
        title="No billing information"
        description="Your billing details and subscription plan will appear here."
      />
    </div>
  );
}
