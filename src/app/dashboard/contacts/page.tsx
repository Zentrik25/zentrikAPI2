"use client";

import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ContactRow, ContactRowSkeleton } from "@/components/contacts/contact-row";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import { useContacts } from "@/features/contacts/hooks/use-contacts";
import { Users } from "lucide-react";

export default function ContactsPage() {
  const { data: workspaces, isLoading: wsLoading } = useWorkspaces();
  const workspace = workspaces?.[0] ?? null;

  const {
    data,
    isLoading: contactsLoading,
    isError,
    refetch,
  } = useContacts(workspace?.id);

  const isLoading = wsLoading || contactsLoading;
  const contacts = data?.items ?? [];
  const total = data?.meta?.total ?? 0;

  return (
    <div>
      <PageHeader
        title="Contacts"
        description={
          !isLoading && workspace && total > 0
            ? `${total} contact${total !== 1 ? "s" : ""}`
            : "Manage your WhatsApp contacts."
        }
      />

      {!isLoading && isError && (
        <ErrorState
          title="Failed to load contacts"
          description="Could not retrieve your contacts. Please try again."
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && contacts.length === 0 && (
        <EmptyState
          icon={Users}
          title="No contacts yet"
          description="Contacts appear automatically when customers send WhatsApp messages."
        />
      )}

      {(isLoading || (!isError && contacts.length > 0)) && (
        <div className="rounded-xl border border-[rgba(0,0,0,0.06)] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(0,0,0,0.06)] bg-[rgba(0,0,0,0.02)]">
                <th className="py-3 px-4 text-left text-[12px] font-medium text-muted-foreground">Contact</th>
                <th className="py-3 px-4 text-left text-[12px] font-medium text-muted-foreground">Phone</th>
                <th className="py-3 px-4 text-left text-[12px] font-medium text-muted-foreground">Last Intent</th>
                <th className="py-3 px-4 text-center text-[12px] font-medium text-muted-foreground">Total Conversations</th>
                <th className="py-3 px-4 text-left text-[12px] font-medium text-muted-foreground">Last Seen</th>
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 8 }).map((_, i) => <ContactRowSkeleton key={i} />)
                : contacts.map((c) => (
                    <ContactRow key={c.id} contact={c} workspaceId={workspace!.id} />
                  ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
