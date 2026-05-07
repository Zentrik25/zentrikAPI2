import { z } from "zod";

export type WorkspaceStatus =
  | "PROVISIONING"
  | "ACTIVE"
  | "SUSPENDED"
  | "ARCHIVED";

export type WorkspaceRole = "OWNER" | "ADMIN" | "MEMBER";

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  owner_user_id: string;
  status: WorkspaceStatus;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceMember {
  user_id: string;
  workspace_id: string;
  role: WorkspaceRole;
  name?: string | null;
  email: string;
  joined_at: string;
}

export const createWorkspaceSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
  slug: z
    .string()
    .max(50, "Slug too long")
    .regex(/^[a-z0-9-]*$/, "Lowercase letters, numbers, and hyphens only")
    .optional()
    .or(z.literal("")),
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;

export const updateWorkspaceSchema = z.object({
  name: z.string().min(1, "Name is required").max(100).optional(),
  slug: z
    .string()
    .max(50)
    .regex(/^[a-z0-9-]*$/, "Lowercase letters, numbers, and hyphens only")
    .optional()
    .or(z.literal("")),
  status: z.enum(["PROVISIONING", "ACTIVE", "SUSPENDED", "ARCHIVED"]).optional(),
});

export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>;

export const deleteWorkspaceSchema = z.object({
  confirm_name: z.string().min(1, "Confirmation is required"),
});

export type DeleteWorkspaceInput = z.infer<typeof deleteWorkspaceSchema>;

export const inviteMemberSchema = z.object({
  email: z.string().min(1, "Email is required").email("Valid email required"),
  role: z.enum(["ADMIN", "MEMBER"]),
});

export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;

export interface UpdateMemberInput {
  role: "ADMIN" | "MEMBER";
}

export const STATUS_LABELS: Record<WorkspaceStatus, string> = {
  PROVISIONING: "Provisioning",
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
  ARCHIVED: "Archived",
};

export const ROLE_LABELS: Record<WorkspaceRole, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  MEMBER: "Member",
};
