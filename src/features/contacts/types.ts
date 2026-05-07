import { z } from "zod";

export type CustomerIntent = "support" | "sales" | "complaint" | "inquiry" | "escalation" | "unknown";

export interface CustomerProfile {
  id: string;
  workspace_id: string;
  phone: string;
  display_name: string | null;
  preferred_language: string;
  notes_summary: string | null;
  last_intent: CustomerIntent;
  last_seen_at: string | null;
  escalation_count: number;
  total_conversations: number;
  created_at: string | null;
  updated_at: string | null;
}

export const INTENT_LABELS: Record<CustomerIntent, string> = {
  support: "Support",
  sales: "Sales",
  complaint: "Complaint",
  inquiry: "Inquiry",
  escalation: "Escalation",
  unknown: "Unknown",
};

export const INTENT_COLORS: Record<CustomerIntent, string> = {
  support: "bg-[#3b82f6]/[0.10] text-[#2563eb]",
  sales: "bg-[#10b981]/[0.10] text-[#059669]",
  complaint: "bg-[#ef4444]/[0.10] text-[#dc2626]",
  inquiry: "bg-[#6366f1]/[0.08] text-[#6366f1]",
  escalation: "bg-[#f59e0b]/[0.12] text-[#d97706]",
  unknown: "bg-[rgba(0,0,0,0.05)] text-[rgba(0,0,0,0.48)]",
};

export const updateCustomerSchema = z.object({
  display_name: z.string().min(1).max(255).optional(),
  notes_summary: z.string().max(2000).nullable().optional(),
  preferred_language: z.string().min(2).max(16).optional(),
});

export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
