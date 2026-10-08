import {
  BookOpen,
  FileText,
  FolderOpen,
  GraduationCap,
  MessageSquare,
  NotebookPen,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { SearchResultKind } from "@/types";

export interface SearchKindConfig {
  kind: SearchResultKind;
  /** Chip label (plural). */
  label: string;
  /** Lowercase URL value for `?type=`. */
  param: string;
  icon: LucideIcon;
}

/** Display order of result groups and filter chips. */
export const SEARCH_KINDS: SearchKindConfig[] = [
  { kind: "WORKSPACE", label: "Workspaces", param: "workspace", icon: FolderOpen },
  { kind: "SOURCE", label: "Sources", param: "source", icon: FileText },
  { kind: "NOTE", label: "Notes", param: "note", icon: NotebookPen },
  { kind: "CLASSROOM", label: "Classrooms", param: "classroom", icon: GraduationCap },
  { kind: "LESSON", label: "Lessons", param: "lesson", icon: BookOpen },
  { kind: "CONVERSATION", label: "AI conversations", param: "conversation", icon: MessageSquare },
  { kind: "GENERATED", label: "Generated content", param: "generated", icon: Sparkles },
];

export const searchKindConfig = Object.fromEntries(SEARCH_KINDS.map((k) => [k.kind, k])) as Record<
  SearchResultKind,
  SearchKindConfig
>;

export function kindFromParam(param: string | null): SearchResultKind | null {
  if (!param) return null;
  return SEARCH_KINDS.find((k) => k.param === param.toLowerCase())?.kind ?? null;
}

export const SUGGESTED_SEARCHES = ["neural networks", "normalization", "logistic regression", "Kubernetes", "Korean vocabulary"];

/** Minimum characters before a search runs (matches `useSearch`). */
export const MIN_QUERY_LENGTH = 2;

export const SEARCH_DEBOUNCE_MS = 300;
