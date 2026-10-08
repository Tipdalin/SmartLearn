import { env } from "@/config/env";
import { mockGenerationApi } from "@/lib/mock/services/generation";
import type { GenerateRequest, GeneratedContent, SaveGeneratedContentRequest } from "@/types";
import { http } from "./http";

export interface GenerationApi {
  getGenerated(workspaceId: string): Promise<GeneratedContent[]>;
  getGeneratedItem(id: string): Promise<GeneratedContent>;
  generate(data: GenerateRequest): Promise<GeneratedContent>;
  updateGenerated(id: string, data: SaveGeneratedContentRequest): Promise<GeneratedContent>;
  deleteGenerated(id: string): Promise<void>;
}

const httpGenerationApi: GenerationApi = {
  getGenerated: (workspaceId) => http.get<GeneratedContent[]>(`/workspaces/${workspaceId}/generations`),
  getGeneratedItem: (id) => http.get<GeneratedContent>(`/generations/${id}`),
  generate: ({ workspaceId, ...data }) =>
    http.post<GeneratedContent>(`/workspaces/${workspaceId}/generations`, data),
  updateGenerated: (id, data) => http.put<GeneratedContent>(`/generations/${id}`, data),
  deleteGenerated: (id) => http.delete(`/generations/${id}`),
};

export const generationApi: GenerationApi = env.useMockApi ? mockGenerationApi : httpGenerationApi;
