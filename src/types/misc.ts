import type { ID, ISODateString } from "./common";

/* ---------- Search ---------- */

export type SearchResultKind =
  | "WORKSPACE"
  | "SOURCE"
  | "NOTE"
  | "CLASSROOM"
  | "LESSON"
  | "CONVERSATION"
  | "GENERATED";

export interface SearchResult {
  id: ID;
  kind: SearchResultKind;
  title: string;
  snippet: string;
  /** Workspace or classroom the item belongs to. */
  context?: string;
  href: string;
  updatedAt: ISODateString;
}

export interface SearchParams {
  query: string;
  kinds?: SearchResultKind[];
}

/* ---------- Notifications ---------- */

export type NotificationKind =
  | "SOURCE_READY"
  | "SOURCE_FAILED"
  | "CLASSROOM_MATERIAL"
  | "CLASSROOM_ACTIVITY"
  | "GENERATION_COMPLETE"
  | "SYSTEM";

export interface AppNotification {
  id: ID;
  kind: NotificationKind;
  title: string;
  body: string;
  href?: string;
  read: boolean;
  createdAt: ISODateString;
}

/* ---------- Dashboard ---------- */

export interface ContinueLearningItem {
  id: ID;
  kind: "QUIZ" | "FLASHCARDS" | "LESSON" | "SOURCE";
  title: string;
  context: string;
  progress: number;
  href: string;
}

export interface RecommendedActivity {
  id: ID;
  title: string;
  reason: string;
  kind: "QUIZ" | "FLASHCARDS" | "REVIEW" | "LESSON";
  estimatedMinutes: number;
  href: string;
}

export interface DashboardSummary {
  streakDays: number;
  studyMinutesThisWeek: number;
  continueLearning: ContinueLearningItem[];
  recommended: RecommendedActivity[];
}
