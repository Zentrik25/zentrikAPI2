import { apiClient } from "@/lib/api/client";
import type {
  CreateWorkspaceInput,
  InviteMemberInput,
  UpdateMemberInput,
  UpdateWorkspaceInput,
  Workspace,
  WorkspaceMember,
} from "./types";

export const workspacesApi = {
  create: (input: CreateWorkspaceInput) =>
    apiClient.post<Workspace>("/api/v1/workspaces", input),

  listMy: () => apiClient.get<Workspace[]>("/api/v1/workspaces/me"),

  get: (id: string) =>
    apiClient.get<Workspace>(`/api/v1/workspaces/${id}`),

  update: (id: string, input: UpdateWorkspaceInput) =>
    apiClient.patch<Workspace>(`/api/v1/workspaces/${id}`, input),

  delete: (id: string, confirmName: string) =>
    apiClient.delete<void>(`/api/v1/workspaces/${id}`, {
      body: { confirm_name: confirmName },
    }),

  // Members — backend-dependent
  listMembers: (workspaceId: string) =>
    apiClient.get<WorkspaceMember[]>(
      `/api/v1/workspaces/${workspaceId}/members`,
    ),

  inviteMember: (workspaceId: string, input: InviteMemberInput) =>
    apiClient.post<WorkspaceMember>(
      `/api/v1/workspaces/${workspaceId}/members/invite`,
      input,
    ),

  updateMember: (
    workspaceId: string,
    userId: string,
    input: UpdateMemberInput,
  ) =>
    apiClient.patch<WorkspaceMember>(
      `/api/v1/workspaces/${workspaceId}/members/${userId}`,
      input,
    ),

  removeMember: (workspaceId: string, userId: string) =>
    apiClient.delete<void>(
      `/api/v1/workspaces/${workspaceId}/members/${userId}`,
    ),
};
