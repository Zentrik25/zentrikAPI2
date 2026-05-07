import { z } from "zod";

export type KnowledgeType =
  | "faq"
  | "policy"
  | "service"
  | "pricing"
  | "hours"
  | "contact"
  | "general";

export type KnowledgeStatus = "active" | "archived";

export interface KnowledgeEntry {
  id: string;
  workspace_id: string;
  title: string;
  content: string;
  knowledge_type: KnowledgeType;
  status: KnowledgeStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export const KNOWLEDGE_TYPE_LABELS: Record<KnowledgeType, string> = {
  faq: "FAQ",
  policy: "Policy",
  service: "Service",
  pricing: "Pricing",
  hours: "Hours",
  contact: "Contact",
  general: "General",
};

export const createKnowledgeSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  content: z.string().min(1, "Content is required").max(10000),
  knowledge_type: z.enum([
    "faq",
    "policy",
    "service",
    "pricing",
    "hours",
    "contact",
    "general",
  ] as const),
});

export type CreateKnowledgeInput = z.infer<typeof createKnowledgeSchema> & {
  workspace_id: string;
};

export const updateKnowledgeSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  content: z.string().min(1).max(10000).optional(),
  knowledge_type: z
    .enum(["faq", "policy", "service", "pricing", "hours", "contact", "general"] as const)
    .optional(),
});

export type UpdateKnowledgeInput = z.infer<typeof updateKnowledgeSchema>;
