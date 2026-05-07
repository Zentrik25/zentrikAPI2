import { z } from "zod";

export const sendTestMessageSchema = z.object({
  phone_number: z
    .string()
    .min(1, "Phone number is required")
    .regex(/^\+[1-9]\d{6,14}$/, "Use international format: +1234567890"),
  message: z.string().min(1, "Message is required").max(1600),
});

export type SendTestMessageInput = z.infer<typeof sendTestMessageSchema>;

export interface SendTestMessageResponse {
  message_id: string;
  status: "queued" | "sent" | "delivered" | "failed";
  delivered_at?: string;
}
