"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { billingApi } from "../api";
import type { SubscribeRequest } from "../types";

export function useBillingPlans() {
  return useQuery({
    queryKey: ["billing", "plans"],
    queryFn: async () => {
      const result = await billingApi.listPlans();
      return result.plans ?? [];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useBillingStatus() {
  return useQuery({
    queryKey: ["billing", "status"],
    queryFn: () => billingApi.getStatus(),
    staleTime: 0,
  });
}

export function useSubscribe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SubscribeRequest) => billingApi.subscribe(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["billing", "status"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Payment initiation failed");
    },
  });
}

export function useCheckTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reference: string) => billingApi.checkTransaction(reference),
    onSuccess: (data) => {
      if (data.plan_activated) {
        queryClient.invalidateQueries({ queryKey: ["billing", "status"] });
        toast.success("Subscription activated!");
      }
    },
  });
}
