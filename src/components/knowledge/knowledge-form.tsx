"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createKnowledgeSchema,
  KNOWLEDGE_TYPE_LABELS,
  updateKnowledgeSchema,
  type KnowledgeEntry,
  type UpdateKnowledgeInput,
} from "@/features/knowledge/types";
import {
  useCreateKnowledge,
  useUpdateKnowledge,
} from "@/features/knowledge/hooks/use-knowledge";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

type CreateFormValues = z.infer<typeof createKnowledgeSchema>;

interface CreateKnowledgeFormProps {
  workspaceId: string;
  onSuccess?: () => void;
}

export function CreateKnowledgeForm({ workspaceId, onSuccess }: CreateKnowledgeFormProps) {
  const createMutation = useCreateKnowledge(workspaceId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateFormValues>({
    resolver: zodResolver(createKnowledgeSchema),
    defaultValues: { title: "", content: "", knowledge_type: "general" },
  });

  async function onSubmit(data: CreateFormValues) {
    await createMutation.mutateAsync(data);
    reset();
    onSuccess?.();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="k-title">Title</Label>
        <Input
          id="k-title"
          placeholder="Store hours, return policy..."
          autoFocus
          {...register("title")}
        />
        {errors.title && (
          <p className="type-micro text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="k-type">Category</Label>
        <select id="k-type" className="form-control" {...register("knowledge_type")}>
          {Object.entries(KNOWLEDGE_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="k-content">Content</Label>
        <textarea
          id="k-content"
          rows={5}
          className="form-control resize-y min-h-[120px]"
          placeholder="Write the knowledge content your AI will use to answer questions..."
          {...register("content")}
        />
        {errors.content && (
          <p className="type-micro text-destructive">{errors.content.message}</p>
        )}
      </div>

      <Button
        type="submit"
        size="pill"
        className="w-full"
        disabled={isSubmitting || createMutation.isPending}
      >
        {(isSubmitting || createMutation.isPending) && (
          <Loader2 className="h-4 w-4 animate-spin" />
        )}
        Save Entry
      </Button>
    </form>
  );
}

interface EditKnowledgeFormProps {
  entry: KnowledgeEntry;
  workspaceId: string;
}

export function EditKnowledgeForm({ entry, workspaceId }: EditKnowledgeFormProps) {
  const updateMutation = useUpdateKnowledge(workspaceId, entry.id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<UpdateKnowledgeInput>({
    resolver: zodResolver(updateKnowledgeSchema),
    defaultValues: {
      title: entry.title,
      content: entry.content,
      knowledge_type: entry.knowledge_type,
    },
  });

  useEffect(() => {
    reset({
      title: entry.title,
      content: entry.content,
      knowledge_type: entry.knowledge_type,
    });
  }, [entry, reset]);

  function onSubmit(data: UpdateKnowledgeInput) {
    updateMutation.mutate(data);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="k-title">Title</Label>
        <Input id="k-title" {...register("title")} />
        {errors.title && (
          <p className="type-micro text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="k-type">Category</Label>
        <select id="k-type" className="form-control" {...register("knowledge_type")}>
          {Object.entries(KNOWLEDGE_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="k-content">Content</Label>
        <textarea
          id="k-content"
          rows={8}
          className="form-control resize-y min-h-[200px]"
          {...register("content")}
        />
        {errors.content && (
          <p className="type-micro text-destructive">{errors.content.message}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Button
          type="submit"
          size="pill"
          disabled={!isDirty || isSubmitting || updateMutation.isPending}
        >
          {(isSubmitting || updateMutation.isPending) && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          Save changes
        </Button>
        {!isDirty && (
          <span className="type-micro text-muted-foreground">No unsaved changes</span>
        )}
      </div>
    </form>
  );
}
