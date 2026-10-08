import type { ID, ISODateString } from "./common";

export type SourceType =
  | "PDF"
  | "DOCX"
  | "PPTX"
  | "TXT"
  | "MARKDOWN"
  | "XLSX"
  | "CSV"
  | "IMAGE"
  | "URL"
  | "YOUTUBE"
  | "AUDIO"
  | "VIDEO";

export type SourceStatus = "UPLOADING" | "PROCESSING" | "READY" | "FAILED";

export interface Source {
  id: ID;
  workspaceId: ID;
  title: string;
  type: SourceType;
  status: SourceStatus;
  /** Upload / processing progress, 0–100. Only meaningful while not READY. */
  progress?: number;
  errorMessage?: string;
  tags: string[];
  /** Original URL for URL / YouTube sources. */
  url?: string;
  fileName?: string;
  sizeBytes?: number;
  /** Page count, slide count, or duration in seconds depending on type. */
  pageCount?: number;
  durationSeconds?: number;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface SourceDefinition {
  term: string;
  definition: string;
}

export interface SourceSection {
  id: ID;
  heading: string;
  content: string;
  /** Page number or timestamp label, used for citation anchors. */
  locator: string;
}

export interface SourceDetail extends Source {
  summary: string;
  topics: string[];
  keywords: string[];
  concepts: string[];
  definitions: SourceDefinition[];
  sections: SourceSection[];
  wordCount?: number;
  language?: string;
}

export interface AddFileSourceRequest {
  workspaceId: ID;
  file: File;
  tags?: string[];
}

export interface AddLinkSourceRequest {
  workspaceId: ID;
  type: "URL" | "YOUTUBE";
  url: string;
  title?: string;
  tags?: string[];
}

export interface UpdateSourceRequest {
  title?: string;
  tags?: string[];
}
