import type { ID, ISODateString } from "./common";

export type WorkspaceColor = "indigo" | "sky" | "emerald" | "amber" | "rose" | "violet";

export interface Workspace {
  id: ID;
  name: string;
  description: string;
  color: WorkspaceColor;
  isFavorite: boolean;
  sourceCount: number;
  noteCount: number;
  /** 0–100, derived from quiz/flashcard activity. */
  progress: number;
  lastOpenedAt: ISODateString;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface CreateWorkspaceRequest {
  name: string;
  description?: string;
  color: WorkspaceColor;
}

export type UpdateWorkspaceRequest = Partial<CreateWorkspaceRequest> & {
  isFavorite?: boolean;
};

export interface WorkspaceStats {
  sources: number;
  readySources: number;
  notes: number;
  conversations: number;
  quizzes: number;
  flashcardDecks: number;
  averageQuizScore: number | null;
  studyMinutesThisWeek: number;
}
