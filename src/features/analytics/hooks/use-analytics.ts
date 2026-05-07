"use client";

import { useQuery } from "@tanstack/react-query";
import { analyticsApi } from "../api";

export function useAnalyticsDashboard(
  workspaceId: string | undefined,
  days = 30,
) {
  return useQuery({
    queryKey: ["analytics", "dashboard", workspaceId, days],
    queryFn: () => analyticsApi.getDashboard(workspaceId!, days),
    enabled: !!workspaceId,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
  });
}
