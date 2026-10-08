import type { ID, ISODateString } from "./common";

export interface Note {
  id: ID;
  workspaceId: ID;
  title: string;
  /** Markdown body. */
  content: string;
  tags: string[];
  isFavorite: boolean;
  /** Sources this note references. */
  sourceIds: ID[];
  /** Set when the note was created from an AI generation. */
  generatedBy?: "AI";
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface CreateNoteRequest {
  workspaceId: ID;
  title: string;
  content: string;
  tags?: string[];
  sourceIds?: ID[];
  generatedBy?: "AI";
}

export type UpdateNoteRequest = Partial<Omit<CreateNoteRequest, "workspaceId">> & {
  isFavorite?: boolean;
};
