"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createKnowledgeSchema } from "@/features/knowledge/types";
import { knowledgeApi } from "@/features/knowledge/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type FormValues = z.infer<typeof createKnowledgeSchema>;

interface StepAddKnowledgeProps {
  workspaceId: string;
  onComplete: (knowledgeId?: string) => void;
  onSkip: () => void;
}

export function StepAddKnowledge({
  workspaceId,
  onComplete,
  onSkip,
}: StepAddKnowledgeProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(createKnowledgeSchema),
    defaultValues: { title: "", content: "", knowledge_type: "general" },
  });

  async function onSubmit(data: FormValues) {
    if (!UUID_RE.test(workspaceId)) {
      toast.error("Invalid workspace reference. Please restart onboarding.");
      return;
    }

    try {
      const result = await knowledgeApi.create({ ...data, workspace_id: workspaceId });
      const entry = result.knowledge;
      localStorage.setItem("onboarding.knowledge_id", entry.id);
      onComplete(entry.id);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to add knowledge",
      );
    }
  }

  return (
    <div className="dashboard-panel p-6 max-w-lg">
      <h2 className="type-tile-heading mb-1">Add business knowledge</h2>
      <p className="type-caption text-muted-foreground mb-6">
        Teach your AI about your business — products, hours, policies, FAQs.
        You can always add more later.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="k-title">Title</Label>
          <Input
            id="k-title"
            placeholder="Business hours & policies"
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
            <option value="general">General</option>
            <option value="faq">FAQ</option>
            <option value="policy">Policy</option>
            <option value="service">Service</option>
            <option value="pricing">Pricing</option>
            <option value="hours">Hours</option>
            <option value="contact">Contact</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="k-content">Business information</Label>
          <textarea
            id="k-content"
            rows={6}
            className="form-control resize-y min-h-[140px]"
            placeholder="Describe your business: products/services, hours of operation, return policies, pricing, FAQs..."
            {...register("content")}
          />
          {errors.content && (
            <p className="type-micro text-destructive">
              {errors.content.message}
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <Button type="submit" size="pill" className="flex-1" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isSubmitting ? "Saving..." : "Save Knowledge"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="pill"
            onClick={onSkip}
            className="flex items-center gap-2"
          >
            Skip for now
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
