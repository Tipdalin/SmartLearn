import { env } from "@/config/env";
import { mockWorkspaceApi } from "@/lib/mock/services/workspace";
import type {
  CreateWorkspaceRequest,
  UpdateWorkspaceRequest,
  Workspace,
  WorkspaceStats,
} from "@/types";
import { http } from "./http";

export interface WorkspaceApi {
  getWorkspaces(): Promise<Workspace[]>;
  getWorkspace(id: string): Promise<Workspace>;
  getWorkspaceStats(id: string): Promise<WorkspaceStats>;
  createWorkspace(data: CreateWorkspaceRequest): Promise<Workspace>;
  updateWorkspace(id: string, data: UpdateWorkspaceRequest): Promise<Workspace>;
  deleteWorkspace(id: string): Promise<void>;
}

const httpWorkspaceApi: WorkspaceApi = {
  getWorkspaces: () => http.get<Workspace[]>("/workspaces"),
  getWorkspace: (id) => http.get<Workspace>(`/workspaces/${id}`),
  getWorkspaceStats: (id) => http.get<WorkspaceStats>(`/workspaces/${id}/stats`),
  createWorkspace: (data) => http.post<Workspace>("/workspaces", data),
  updateWorkspace: (id, data) => http.patch<Workspace>(`/workspaces/${id}`, data),
  deleteWorkspace: (id) => http.delete(`/workspaces/${id}`),
};

export const workspaceApi: WorkspaceApi = env.useMockApi ? mockWorkspaceApi : httpWorkspaceApi;
