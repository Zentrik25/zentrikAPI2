import { apiClient } from "@/lib/api/client";
import type {
  BillingPlan,
  BillingStatus,
  CheckTransactionResponse,
  SubscribeRequest,
  SubscribeResponse,
} from "./types";

export const billingApi = {
  listPlans: () =>
    apiClient.get<{ plans: BillingPlan[] }>("/api/v1/billing/plans"),

  subscribe: (input: SubscribeRequest) =>
    apiClient.post<SubscribeResponse>("/api/v1/billing/subscribe", input),

  getStatus: () =>
    apiClient.get<BillingStatus>("/api/v1/billing/status"),

  checkTransaction: (reference: string) =>
    apiClient.post<CheckTransactionResponse>("/api/v1/billing/check-transaction", { reference }),
};
