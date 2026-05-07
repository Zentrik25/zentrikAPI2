export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export const APP_NAME = "Zentrik";
export const APP_DESCRIPTION = "Zentrik platform";

export const ROUTES = {
  home: "/",
  login: "/login",
  dashboard: "/dashboard",
  workspaces: "/dashboard/workspaces",
  workspaceSettings: (id: string) => `/dashboard/workspaces/${id}/settings`,
  workspaceMembers: (id: string) => `/dashboard/workspaces/${id}/members`,
} as const;
