"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { contactsApi } from "../api";
import type { CustomerProfile, UpdateCustomerInput } from "../types";

export function useContacts(workspaceId: string | null | undefined) {
  return useQuery({
    queryKey: ["contacts", workspaceId],
    queryFn: async (): Promise<{ items: CustomerProfile[]; meta: { total: number; limit: number; offset: number } }> => {
      const result = await contactsApi.list(workspaceId!);
      return result;
    },
    enabled: !!workspaceId,
  });
}

export function useContact(
  workspaceId: string | null | undefined,
  customerId: string | null | undefined,
) {
  return useQuery({
    queryKey: ["contacts", workspaceId, customerId],
    queryFn: async (): Promise<CustomerProfile> => {
      const result = await contactsApi.get(workspaceId!, customerId!);
      return result.customer;
    },
    enabled: !!workspaceId && !!customerId,
  });
}

export function useUpdateContact(workspaceId: string, customerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateCustomerInput) =>
      contactsApi.update(workspaceId, customerId, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["contacts", workspaceId] });
      queryClient.setQueryData(["contacts", workspaceId, customerId], data.customer);
      toast.success("Contact updated");
    },
    onError: () => toast.error("Failed to update contact"),
  });
}
