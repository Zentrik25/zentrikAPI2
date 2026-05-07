import { apiClient } from "@/lib/api/client";
import type { CustomerProfile, UpdateCustomerInput } from "./types";

interface CustomerListResult {
  items: CustomerProfile[];
  meta: { total: number; limit: number; offset: number };
}

export const contactsApi = {
  list: (workspaceId: string, params?: { limit?: number; offset?: number }) => {
    const qs = new URLSearchParams({ workspace_id: workspaceId });
    if (params?.limit != null) qs.set("limit", String(params.limit));
    if (params?.offset != null) qs.set("offset", String(params.offset));
    return apiClient.get<CustomerListResult>(`/api/v1/customers?${qs}`);
  },
  get: (workspaceId: string, customerId: string) =>
    apiClient.get<{ customer: CustomerProfile }>(
      `/api/v1/customers/${customerId}?workspace_id=${encodeURIComponent(workspaceId)}`
    ),
  update: (workspaceId: string, customerId: string, input: UpdateCustomerInput) =>
    apiClient.patch<{ customer: CustomerProfile }>(
      `/api/v1/customers/${customerId}?workspace_id=${encodeURIComponent(workspaceId)}`,
      input
    ),
};
