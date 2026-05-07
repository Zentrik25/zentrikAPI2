"use client";

import { use } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { ContactEditForm } from "@/components/contacts/contact-edit-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import { useContact } from "@/features/contacts/hooks/use-contacts";
import { INTENT_COLORS, INTENT_LABELS } from "@/features/contacts/types";
import { cn } from "@/lib/cn";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface ContactPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ workspace_id?: string }>;
}

export default function ContactPage({ params, searchParams }: ContactPageProps) {
  const { id: customerId } = use(params);
  const { workspace_id: wsFromQuery } = use(searchParams);

  const { data: workspaces, isLoading: wsLoading } = useWorkspaces();
  const workspaceId = wsFromQuery ?? workspaces?.[0]?.id ?? null;

  const {
    data: contact,
    isLoading: contactLoading,
    isError,
    refetch,
  } = useContact(workspaceId, customerId);

  const isLoading = wsLoading || contactLoading;

  const avatarLetter = contact?.display_name?.[0]?.toUpperCase()
    ?? contact?.phone?.[0]
    ?? "?";

  return (
    <div>
      <div className="mb-6">
        <Button variant="ghost" size="sm" className="-ml-2" asChild>
          <Link href="/dashboard/contacts">
            <ArrowLeft className="h-4 w-4" />
            Back to Contacts
          </Link>
        </Button>
      </div>

      {isLoading && (
        <>
          <div className="mb-8">
            <Skeleton className="h-9 w-48" />
            <Skeleton className="mt-2 h-5 w-32" />
          </div>
          <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
            <div className="dashboard-panel p-6 space-y-4">
              <Skeleton className="h-16 w-16 rounded-full" />
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
            <div className="dashboard-panel p-6 space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        </>
      )}

      {!isLoading && isError && (
        <ErrorState
          title="Failed to load contact"
          description="Could not retrieve this contact's profile. Please try again."
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && contact && workspaceId && (
        <>
          <PageHeader
            title={contact.display_name ?? contact.phone}
            description={contact.phone}
          />

          <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
            {/* Left — profile summary */}
            <div className="dashboard-panel p-6 flex flex-col gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#6366f1]/[0.10] text-[#6366f1] text-[28px] font-semibold">
                {avatarLetter}
              </div>

              <div>
                <p className="text-[20px] font-semibold text-[#1d1d1f] leading-tight">
                  {contact.display_name ?? contact.phone}
                </p>
                <p className="text-[13px] text-muted-foreground font-mono mt-0.5">
                  {contact.phone}
                </p>
              </div>

              <span
                className={cn(
                  "self-start inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                  INTENT_COLORS[contact.last_intent],
                )}
              >
                {INTENT_LABELS[contact.last_intent]}
              </span>

              <div className="pt-2 border-t border-[rgba(0,0,0,0.06)] space-y-3">
                <div className="flex justify-between text-[13px]">
                  <span className="text-muted-foreground">Conversations</span>
                  <span className="font-medium">{contact.total_conversations}</span>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="text-muted-foreground">Escalations</span>
                  <span className="font-medium">{contact.escalation_count}</span>
                </div>
                {contact.last_seen_at && (
                  <div className="flex justify-between text-[13px]">
                    <span className="text-muted-foreground">Last seen</span>
                    <span className="font-medium">
                      {new Date(contact.last_seen_at).toLocaleDateString()}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[13px]">
                  <span className="text-muted-foreground">Language</span>
                  <span className="font-medium">{contact.preferred_language}</span>
                </div>
              </div>
            </div>

            {/* Right — edit form */}
            <div className="dashboard-panel p-6">
              <h2 className="text-[16px] font-semibold text-[#1d1d1f] mb-5">Edit Profile</h2>
              <ContactEditForm contact={contact} workspaceId={workspaceId} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
