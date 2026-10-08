/**
 * Central query-key factory. Keys are hierarchical so invalidating a prefix
 * (e.g. `queryKeys.sources.all`) refreshes every dependent query.
 */
export const queryKeys = {
  user: {
    me: ["user", "me"] as const,
    preferences: ["user", "preferences"] as const,
  },
  workspaces: {
    all: ["workspaces"] as const,
    list: () => [...queryKeys.workspaces.all, "list"] as const,
    detail: (id: string) => [...queryKeys.workspaces.all, "detail", id] as const,
    stats: (id: string) => [...queryKeys.workspaces.all, "stats", id] as const,
  },
  sources: {
    all: ["sources"] as const,
    list: (workspaceId: string) => [...queryKeys.sources.all, "list", workspaceId] as const,
    recent: () => [...queryKeys.sources.all, "recent"] as const,
    detail: (id: string) => [...queryKeys.sources.all, "detail", id] as const,
  },
  notes: {
    all: ["notes"] as const,
    list: (workspaceId: string) => [...queryKeys.notes.all, "list", workspaceId] as const,
  },
  conversations: {
    all: ["conversations"] as const,
    list: (workspaceId?: string | null) => [...queryKeys.conversations.all, "list", workspaceId ?? "all"] as const,
    detail: (id: string) => [...queryKeys.conversations.all, "detail", id] as const,
  },
  generated: {
    all: ["generated"] as const,
    list: (workspaceId: string) => [...queryKeys.generated.all, "list", workspaceId] as const,
  },
  quizzes: {
    all: ["quizzes"] as const,
    list: (workspaceId?: string) => [...queryKeys.quizzes.all, "list", workspaceId ?? "all"] as const,
    detail: (id: string) => [...queryKeys.quizzes.all, "detail", id] as const,
  },
  decks: {
    all: ["decks"] as const,
    list: (workspaceId?: string) => [...queryKeys.decks.all, "list", workspaceId ?? "all"] as const,
    detail: (id: string) => [...queryKeys.decks.all, "detail", id] as const,
  },
  classrooms: {
    all: ["classrooms"] as const,
    list: () => [...queryKeys.classrooms.all, "list"] as const,
    detail: (id: string) => [...queryKeys.classrooms.all, "detail", id] as const,
    preview: (code: string) => [...queryKeys.classrooms.all, "preview", code] as const,
  },
  search: {
    results: (query: string, kinds: string[]) => ["search", query, kinds] as const,
    recent: ["search", "recent"] as const,
  },
  notifications: ["notifications"] as const,
  dashboard: ["dashboard"] as const,
};
