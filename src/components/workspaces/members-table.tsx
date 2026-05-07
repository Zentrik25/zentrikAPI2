"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { WorkspaceMember } from "@/features/workspaces/types";
import { ROLE_LABELS } from "@/features/workspaces/types";
import { MoreHorizontal, Trash2 } from "lucide-react";
import { useState } from "react";

interface MembersTableProps {
  members: WorkspaceMember[];
  isLoading: boolean;
  currentUserId?: string;
}

export function MembersTable({
  members,
  isLoading,
  currentUserId,
}: MembersTableProps) {
  if (isLoading) {
    return <MembersTableSkeleton />;
  }

  if (members.length === 0) {
    return (
      <div className="dashboard-panel p-12 text-center">
        <p className="type-caption text-muted-foreground">
          No members found.
        </p>
      </div>
    );
  }

  return (
    <div className="dashboard-panel overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="px-6 py-3 text-left type-micro font-medium text-muted-foreground">
              Name
            </th>
            <th className="px-6 py-3 text-left type-micro font-medium text-muted-foreground">
              Email
            </th>
            <th className="px-6 py-3 text-left type-micro font-medium text-muted-foreground">
              Role
            </th>
            <th className="px-6 py-3 text-left type-micro font-medium text-muted-foreground">
              Joined
            </th>
            <th className="px-6 py-3 text-right type-micro font-medium text-muted-foreground">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {members.map((member) => (
            <MemberRow
              key={member.user_id}
              member={member}
              isCurrentUser={member.user_id === currentUserId}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MemberRow({
  member,
  isCurrentUser,
}: {
  member: WorkspaceMember;
  isCurrentUser: boolean;
}) {
  const [showRemove, setShowRemove] = useState(false);

  return (
    <tr className="hover:bg-button-active/50 transition-colors">
      <td className="px-6 py-3 type-caption">
        {member.name || "—"}
        {isCurrentUser && (
          <span className="ml-2 type-micro text-muted-foreground">(you)</span>
        )}
      </td>
      <td className="px-6 py-3 type-caption text-muted-foreground">
        {member.email}
      </td>
      <td className="px-6 py-3">
        <span className="type-caption">{ROLE_LABELS[member.role]}</span>
      </td>
      <td className="px-6 py-3 type-caption text-muted-foreground">
        {new Date(member.joined_at).toLocaleDateString()}
      </td>
      <td className="px-6 py-3 text-right">
        {member.role !== "OWNER" && !isCurrentUser && (
          <div className="flex items-center justify-end gap-2">
            {!showRemove ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowRemove(true)}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  variant="destructive"
                  size="sm"
                  disabled
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowRemove(false)}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        )}
      </td>
    </tr>
  );
}

function MembersTableSkeleton() {
  return (
    <div className="dashboard-panel p-6 space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-24" />
        </div>
      ))}
    </div>
  );
}
