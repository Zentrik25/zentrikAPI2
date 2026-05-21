export type ConversationStatus = "open" | "bot_active" | "needs_human" | "closed";
export type MessageDirection = "inbound" | "outbound";
export type MessageStatus = "received" | "queued" | "sent" | "delivered" | "read" | "failed";
export type MessageType = "text" | "image" | "audio" | "video" | "document" | "location" | "interactive" | "unknown";

export interface Conversation {
  id: string;
  workspace_id: string;
  channel: "whatsapp";
  customer_phone: string;
  customer_name: string | null;
  customer_avatar_url: string | null;
  business_phone: string | null;
  status: ConversationStatus;
  bot_paused: boolean;
  last_message_at: string | null;
  last_message_preview: string | null;
  last_message_direction: MessageDirection | null;
  assigned_user_id: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface Message {
  id: string;
  workspace_id: string;
  conversation_id: string;
  channel: "whatsapp";
  direction: MessageDirection;
  status: MessageStatus;
  message_type: MessageType;
  channel_message_id: string | null;
  from_phone: string | null;
  to_phone: string | null;
  text_body: string | null;
  error_code: string | null;
  error_message: string | null;
  sent_by_user_id: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export const CONVERSATION_STATUS_LABELS: Record<ConversationStatus, string> = {
  open: "Open",
  bot_active: "Bot Active",
  needs_human: "Needs Human",
  closed: "Closed",
};
