"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createWorkspaceSchema,
  type CreateWorkspaceInput,
} from "@/features/workspaces/types";
import { useCreateWorkspace } from "@/features/workspaces/hooks/use-workspaces";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

export function CreateWorkspaceDialog() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const createMutation = useCreateWorkspace();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<CreateWorkspaceInput>({
    resolver: zodResolver(createWorkspaceSchema),
    defaultValues: { name: "", slug: "" },
  });

  const nameValue = watch("name");

  function autoSlug(name: string) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50);
  }

  function onSubmit(data: CreateWorkspaceInput) {
    const payload = {
      name: data.name,
      ...(data.slug ? { slug: data.slug } : {}),
    };

    createMutation.mutate(payload, {
      onSuccess: (workspace) => {
        setOpen(false);
        reset();
        router.push(`/dashboard/workspaces/${workspace.id}/settings`);
      },
    });
  }

  function handleClose() {
    if (createMutation.isPending) return;
    setOpen(false);
    reset();
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" />
        Create Workspace
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-overlay"
            onClick={handleClose}
          />
          <div className="relative z-10 w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-apple-card">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="type-tile-heading">Create Workspace</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClose}
                disabled={createMutation.isPending}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="My Workspace"
                  autoFocus
                  {...register("name")}
                />
                {errors.name && (
                  <p className="type-micro text-destructive">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">
                  Slug{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="slug"
                  placeholder={nameValue ? autoSlug(nameValue) : "my-workspace"}
                  {...register("slug")}
                />
                {errors.slug && (
                  <p className="type-micro text-destructive">
                    {errors.slug.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  disabled={createMutation.isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Create
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
