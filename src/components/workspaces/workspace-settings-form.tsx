"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  updateWorkspaceSchema,
  type UpdateWorkspaceInput,
  type Workspace,
} from "@/features/workspaces/types";
import { useUpdateWorkspace } from "@/features/workspaces/hooks/use-workspaces";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

interface WorkspaceSettingsFormProps {
  workspace: Workspace;
}

export function WorkspaceSettingsForm({ workspace }: WorkspaceSettingsFormProps) {
  const updateMutation = useUpdateWorkspace();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<UpdateWorkspaceInput>({
    resolver: zodResolver(updateWorkspaceSchema),
    defaultValues: {
      name: workspace.name,
      slug: workspace.slug,
    },
  });

  useEffect(() => {
    reset({ name: workspace.name, slug: workspace.slug });
  }, [workspace.name, workspace.slug, reset]);

  function onSubmit(data: UpdateWorkspaceInput) {
    updateMutation.mutate({ id: workspace.id, ...data });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" {...register("name")} />
        {errors.name && (
          <p className="type-micro text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">Slug</Label>
        <Input id="slug" {...register("slug")} />
        {errors.slug && (
          <p className="type-micro text-destructive">{errors.slug.message}</p>
        )}
      </div>

      <div className="flex items-center gap-3 pt-1">
        <Button type="submit" disabled={!isDirty || updateMutation.isPending}>
          {updateMutation.isPending && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          Save Changes
        </Button>
        {!isDirty && (
          <span className="type-micro text-muted-foreground">
            No changes to save
          </span>
        )}
      </div>
    </form>
  );
}
