"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDeleteWorkspace } from "@/features/workspaces/hooks/use-workspaces";
import { Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface DangerZoneProps {
  workspaceId: string;
  workspaceName: string;
  disabled?: boolean;
}

export function DangerZone({
  workspaceId,
  workspaceName,
  disabled,
}: DangerZoneProps) {
  const [confirmName, setConfirmName] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();
  const deleteMutation = useDeleteWorkspace();

  const nameMatch = confirmName === workspaceName;

  function handleDelete() {
    if (!nameMatch) return;

    deleteMutation.mutate(
      { id: workspaceId, confirmName },
      {
        onSuccess: () => {
          router.push("/dashboard/workspaces");
        },
      },
    );
  }

  function handleCancel() {
    setShowConfirm(false);
    setConfirmName("");
  }

  return (
    <div className="rounded-lg border border-destructive/30 p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h4 className="type-caption font-medium text-destructive">
            Delete Workspace
          </h4>
          <p className="mt-1 type-micro text-muted-foreground">
            Permanently delete this workspace and all associated data. This
            action cannot be undone.
          </p>
        </div>
        {!showConfirm && (
          <Button
            variant="destructive"
            size="sm"
            disabled={disabled}
            onClick={() => setShowConfirm(true)}
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        )}
      </div>

      {showConfirm && (
        <div className="mt-5 space-y-4 border-t border-border pt-5">
          <p className="type-caption text-foreground">
            Type <span className="font-semibold">{workspaceName}</span> to
            confirm deletion.
          </p>
          <Input
            placeholder={workspaceName}
            value={confirmName}
            onChange={(e) => setConfirmName(e.target.value)}
            autoFocus
          />
          <div className="flex gap-3">
            <Button
              variant="destructive"
              size="sm"
              disabled={!nameMatch || deleteMutation.isPending}
              onClick={handleDelete}
            >
              {deleteMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Delete Workspace
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCancel}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
