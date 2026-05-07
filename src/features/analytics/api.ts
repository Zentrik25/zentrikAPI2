import { apiClient } from "@/lib/api/client";
import type { AnalyticsDashboard } from "./types";

export const analyticsApi = {
  getDashboard: (workspaceId: string, days = 30): Promise<AnalyticsDashboard> =>
    apiClient.get<AnalyticsDashboard>(
      `/api/v1/analytics/dashboard?workspace_id=${workspaceId}&days=${days}`,
    ),
};
