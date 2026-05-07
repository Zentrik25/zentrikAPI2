"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const workspaceNameSchema = z.object({
  name: z.string().min(1, "Workspace name is required").max(100, "Name too long"),
});

type WorkspaceNameInput = z.infer<typeof workspaceNameSchema>;

interface StepCreateWorkspaceProps {
  onComplete: (workspaceId: string, name: string) => void;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const workspaceBodySchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(3).max(50).regex(/^[a-z0-9-]*$/).optional(),
});

function autoSlug(name: string): string | null {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);

  // Backend requires slug to be at least 3 chars. Omit if too short so the
  // backend auto-derives it from the name.
  if (slug.length < 3) return null;
  return slug;
}

export function StepCreateWorkspace({ onComplete }: StepCreateWorkspaceProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<WorkspaceNameInput>({
    resolver: zodResolver(workspaceNameSchema),
    defaultValues: { name: "" },
  });

  async function onSubmit(data: WorkspaceNameInput) {
    try {
      const slug = autoSlug(data.name);

      // Zod safety net — malformed body never reaches the wire
      const body = workspaceBodySchema.parse({
        name: data.name.trim(),
        ...(slug ? { slug } : {}),
      });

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
      const workspace = envelope.data;

      if (!workspace?.id || !UUID_RE.test(workspace.id)) {
        throw new Error("Server returned an invalid workspace ID");
      }

      localStorage.setItem("onboarding.workspace_id", workspace.id);
      onComplete(workspace.id, workspace.name);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create workspace",
      );
    }
  }

  return (
    <div className="dashboard-panel p-6 max-w-lg">
      <h2 className="type-tile-heading mb-1">Create your workspace</h2>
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
      </form>
    </div>
  );
}
