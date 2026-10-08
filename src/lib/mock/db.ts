import type {
  AppNotification,
  ClassroomDetail,
  ConversationDetail,
  FlashcardDeckDetail,
  GeneratedContent,
  Note,
  QuizAttemptResult,
  QuizDetail,
  SourceDetail,
  User,
  UserPreferences,
  Workspace,
} from "@/types";
import { seedClassrooms, seedJoinableClassrooms } from "./data/classrooms";
import { seedConversations } from "./data/conversations";
import { seedDecks, seedGenerated, seedQuizzes } from "./data/learning";
import { seedNotes } from "./data/notes";
import { seedNotifications } from "./data/notifications";
import { seedSources } from "./data/sources";
import { seedCurrentUser, seedPreferences } from "./data/users";
import { seedWorkspaces } from "./data/workspaces";

export interface MockDb {
  user: User;
  preferences: UserPreferences;
  workspaces: Workspace[];
  sources: SourceDetail[];
  notes: Note[];
  conversations: ConversationDetail[];
  quizzes: QuizDetail[];
  quizAttempts: QuizAttemptResult[];
  decks: FlashcardDeckDetail[];
  generated: GeneratedContent[];
  classrooms: ClassroomDetail[];
  joinableClassrooms: ClassroomDetail[];
  notifications: AppNotification[];
  recentSearches: string[];
}

let db: MockDb | null = null;

/**
 * In-memory database, created lazily on first access (in the browser) so seed
 * timestamps are relative to "now". State lives until a full page reload.
 */
export function getDb(): MockDb {
  if (!db) {
    db = {
      user: seedCurrentUser(),
      preferences: seedPreferences(),
      workspaces: seedWorkspaces(),
      sources: seedSources(),
      notes: seedNotes(),
      conversations: seedConversations(),
      quizzes: seedQuizzes(),
      quizAttempts: [],
      decks: seedDecks(),
      generated: seedGenerated(),
      classrooms: seedClassrooms(),
      joinableClassrooms: seedJoinableClassrooms(),
      notifications: seedNotifications(),
      recentSearches: ["gradient descent", "BCNF", "rolling update"],
    };
    db.workspaces.forEach((w) => syncWorkspaceCounts(w.id));
  }
  return db;
}

/** Keeps derived workspace counters in sync with child collections. */
export function syncWorkspaceCounts(workspaceId: string) {
  const store = getDb();
  const workspace = store.workspaces.find((w) => w.id === workspaceId);
  if (!workspace) return;
  workspace.sourceCount = store.sources.filter((s) => s.workspaceId === workspaceId).length;
  workspace.noteCount = store.notes.filter((n) => n.workspaceId === workspaceId).length;
}
