import { env } from "@/config/env";
import { mockNoteApi } from "@/lib/mock/services/note";
import type { CreateNoteRequest, Note, UpdateNoteRequest } from "@/types";
import { http } from "./http";

export interface NoteApi {
  getNotes(workspaceId: string): Promise<Note[]>;
  createNote(data: CreateNoteRequest): Promise<Note>;
  updateNote(noteId: string, data: UpdateNoteRequest): Promise<Note>;
  deleteNote(noteId: string): Promise<void>;
}

const httpNoteApi: NoteApi = {
  getNotes: (workspaceId) => http.get<Note[]>(`/workspaces/${workspaceId}/notes`),
  createNote: ({ workspaceId, ...data }) => http.post<Note>(`/workspaces/${workspaceId}/notes`, data),
  updateNote: (noteId, data) => http.patch<Note>(`/notes/${noteId}`, data),
  deleteNote: (noteId) => http.delete(`/notes/${noteId}`),
};

export const noteApi: NoteApi = env.useMockApi ? mockNoteApi : httpNoteApi;
