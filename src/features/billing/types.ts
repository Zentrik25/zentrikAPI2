export interface BillingPlan {
  id: string;
  slug: "free" | "starter" | "pro";
  name: string;
  price: number;
  description: string;
  features: string[];
  is_free: boolean;
}

export interface BillingStatus {
  plan_slug: string;
  plan_name: string;
  price: number;
  status: "active" | "expired" | "cancelled" | null;
  expires_at: string | null;
  days_remaining: number | null;
  is_free: boolean;
  last_transaction_status: string | null;
}

export type PaymentMethod = "ecocash" | "onemoney" | "card";

export interface SubscribeRequest {
  plan_id: string;
  payment_method: PaymentMethod;
  phone_number?: string;
}

export interface SubscribeResponse {
  reference: string;
  poll_url?: string;
  redirect_url?: string;
  payment_method: PaymentMethod;
}

export interface CheckTransactionResponse {
  reference: string;
  status: string;
  paid: boolean;
  plan_activated: boolean;
}
