"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useWorkspaces } from "@/features/workspaces/hooks/use-workspaces";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, ChevronRight, Loader2, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const nameSchema = z.object({
  name: z.string().min(1, "Workspace name is required").max(100, "Name too long"),
});

type NameInput = z.infer<typeof nameSchema>;

function autoSlug(name: string): string | null {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
  return slug.length >= 3 ? slug : null;
}

interface Props {
  onComplete: (workspaceId: string, name: string) => void;
}

export function StepSelectWorkspace({ onComplete }: Props) {
  const { data: workspaces = [], isLoading } = useWorkspaces();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  if (isLoading) {
    return (
      <div className="dashboard-panel p-6 max-w-lg space-y-3">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  // First workspace is pre-selected by default
  const effectiveSelected = selectedId ?? workspaces[0]?.id ?? null;

  if (creating || workspaces.length === 0) {
    return (
      <CreateForm
        onComplete={onComplete}
        onCancel={workspaces.length > 0 ? () => setCreating(false) : null}
      />
    );
  }

  return (
    <div className="dashboard-panel p-6 max-w-lg">
      <h2 className="type-tile-heading mb-1">Select a workspace</h2>
      <p className="type-caption text-muted-foreground mb-5">
        Choose which workspace to connect WhatsApp to, or create a new one.
      </p>

      <div className="space-y-2 mb-6">
        {workspaces.map((ws) => (
          <button
            key={ws.id}
            type="button"
            onClick={() => setSelectedId(ws.id)}
            className={`w-full flex items-center gap-3 rounded-lg border p-4 text-left transition-colors ${
              effectiveSelected === ws.id
                ? "border-primary bg-primary/5"
                : "border-border hover:border-muted-foreground/40"
            }`}
          >
            <Building2 className="h-5 w-5 shrink-0 text-muted-foreground" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{ws.name}</p>
              <p className="type-micro text-muted-foreground">{ws.slug}</p>
            </div>
            {effectiveSelected === ws.id && (
              <ChevronRight className="h-4 w-4 text-primary shrink-0" />
            )}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <Button
          size="pill"
          className="w-full"
          disabled={!effectiveSelected}
          onClick={() => {
            const ws = workspaces.find((w) => w.id === effectiveSelected);
            if (ws) onComplete(ws.id, ws.name);
          }}
        >
          Continue
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="pill"
          className="w-full"
          onClick={() => setCreating(true)}
        >
          <Plus className="h-4 w-4" />
          Create a new workspace
        </Button>
      </div>
    </div>
  );
}

function CreateForm({
  onComplete,
  onCancel,
}: {
  onComplete: (id: string, name: string) => void;
  onCancel: (() => void) | null;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NameInput>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: "" },
  });

  async function onSubmit(data: NameInput) {
    try {
      const slug = autoSlug(data.name);
      const body = { name: data.name.trim(), ...(slug ? { slug } : {}) };

      const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
      const accessToken = localStorage.getItem("zentrik.access_token");

      const res = await fetch(`${baseUrl}/api/v1/workspaces`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to create workspace");
      }

      const envelope = await res.json();
      // Backend wraps: { success, data: { workspace: { ... } } }
      const workspace = envelope?.data?.workspace ?? envelope?.data;

      if (!workspace?.id || !UUID_RE.test(workspace.id)) {
        throw new Error("Server returned an invalid workspace ID");
      }

      onComplete(workspace.id, workspace.name);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create workspace",
      );
    }
  }

  return (
    <div className="dashboard-panel p-6 max-w-lg">
      <h2 className="type-tile-heading mb-1">Create a workspace</h2>
      <p className="type-caption text-muted-foreground mb-6">
        A workspace is where your AI agents, knowledge, and conversations live.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="ws-name">Workspace name</Label>
          <Input
            id="ws-name"
            placeholder="My Business"
            autoFocus
            {...register("name")}
          />
          {errors.name && (
            <p className="type-micro text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <Button type="submit" size="pill" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              "Create Workspace"
            )}
          </Button>
          {onCancel && (
            <Button
              type="button"
              variant="ghost"
              size="pill"
              className="w-full"
              onClick={onCancel}
            >
              Back to selection
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
