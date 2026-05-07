import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Users } from "lucide-react";

export default function ContactsPage() {
  return (
    <div>
      <PageHeader
        title="Contacts"
        description="Manage your contacts and audience lists."
      />
      <EmptyState
        icon={Users}
        title="No contacts yet"
        description="Your contacts will appear here as you build your audience."
      />
    </div>
  );
}
