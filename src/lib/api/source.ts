import { env } from "@/config/env";
import { mockSourceApi } from "@/lib/mock/services/source";
import type {
  AddFileSourceRequest,
  AddLinkSourceRequest,
  Source,
  SourceDetail,
  UpdateSourceRequest,
} from "@/types";
import { http } from "./http";

export interface SourceApi {
  getSources(workspaceId: string): Promise<Source[]>;
  /** Most recent sources across all workspaces. */
  getRecentSources(limit?: number): Promise<Source[]>;
  getSource(sourceId: string): Promise<SourceDetail>;
  uploadFile(data: AddFileSourceRequest): Promise<Source>;
  addLink(data: AddLinkSourceRequest): Promise<Source>;
  updateSource(sourceId: string, data: UpdateSourceRequest): Promise<Source>;
  retrySource(sourceId: string): Promise<Source>;
  deleteSource(sourceId: string): Promise<void>;
}

const httpSourceApi: SourceApi = {
  getSources: (workspaceId) => http.get<Source[]>(`/workspaces/${workspaceId}/sources`),
  getRecentSources: (limit = 5) => http.get<Source[]>("/sources/recent", { limit }),
  getSource: (sourceId) => http.get<SourceDetail>(`/sources/${sourceId}`),
  uploadFile: ({ workspaceId, file, tags = [] }) => {
    const form = new FormData();
    form.append("file", file);
    tags.forEach((tag) => form.append("tags", tag));
    return http.post<Source>(`/workspaces/${workspaceId}/sources/files`, form);
  },
  addLink: ({ workspaceId, ...data }) => http.post<Source>(`/workspaces/${workspaceId}/sources/links`, data),
  updateSource: (sourceId, data) => http.patch<Source>(`/sources/${sourceId}`, data),
  retrySource: (sourceId) => http.post<Source>(`/sources/${sourceId}/retry`),
  deleteSource: (sourceId) => http.delete(`/sources/${sourceId}`),
};

export const sourceApi: SourceApi = env.useMockApi ? mockSourceApi : httpSourceApi;
