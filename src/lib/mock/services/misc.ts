import type { DashboardApi, NotificationApi, SearchApi } from "@/lib/api/misc";
import type { SearchResult } from "@/types";
import { getDb } from "../db";
import { clone, delay } from "../utils";

function matches(query: string, ...fields: (string | undefined)[]) {
  const q = query.toLowerCase();
  return fields.some((f) => f?.toLowerCase().includes(q));
}

function snippet(text: string, query: string) {
  const plain = text.replace(/[#*>`|_-]+/g, " ").replace(/\s+/g, " ").trim();
  const index = plain.toLowerCase().indexOf(query.toLowerCase());
  if (index < 0) return plain.slice(0, 140);
  const start = Math.max(0, index - 50);
  return `${start > 0 ? "…" : ""}${plain.slice(start, start + 150)}…`;
}

export const mockSearchApi: SearchApi = {
  async search({ query, kinds }) {
    await delay(400);
    const db = getDb();
    const q = query.trim();
    if (!q) return [];

    db.recentSearches = [q, ...db.recentSearches.filter((s) => s.toLowerCase() !== q.toLowerCase())].slice(0, 8);
    const workspaceName = (id: string | null) => db.workspaces.find((w) => w.id === id)?.name;

    const results: SearchResult[] = [
      ...db.workspaces
        .filter((w) => matches(q, w.name, w.description))
        .map((w): SearchResult => ({
          id: w.id,
          kind: "WORKSPACE",
          title: w.name,
          snippet: w.description,
          href: `/workspace/${w.id}`,
          updatedAt: w.updatedAt,
        })),
      ...db.sources
        .filter((s) => matches(q, s.title, s.summary, s.tags.join(" "), s.keywords.join(" ")))
        .map((s): SearchResult => ({
          id: s.id,
          kind: "SOURCE",
          title: s.title,
          snippet: snippet(s.summary || s.title, q),
          context: workspaceName(s.workspaceId),
          href: `/workspace/${s.workspaceId}/sources/${s.id}`,
          updatedAt: s.updatedAt,
        })),
      ...db.notes
        .filter((n) => matches(q, n.title, n.content, n.tags.join(" ")))
        .map((n): SearchResult => ({
          id: n.id,
          kind: "NOTE",
          title: n.title,
          snippet: snippet(n.content, q),
          context: workspaceName(n.workspaceId),
          href: `/workspace/${n.workspaceId}/notes?note=${n.id}`,
          updatedAt: n.updatedAt,
        })),
      ...db.classrooms
        .filter((c) => matches(q, c.name, c.subject, c.description))
        .map((c): SearchResult => ({
          id: c.id,
          kind: "CLASSROOM",
          title: c.name,
          snippet: c.description,
          context: c.subject,
          href: `/classroom/${c.id}`,
          updatedAt: c.updatedAt,
        })),
      ...db.classrooms.flatMap((c) =>
        c.chapters.flatMap((ch) =>
          ch.lessons
            .filter((l) => matches(q, l.title, l.description, l.notes))
            .map((l): SearchResult => ({
              id: l.id,
              kind: "LESSON",
              title: l.title,
              snippet: l.description,
              context: c.name,
              href: `/classroom/${c.id}?lesson=${l.id}`,
              updatedAt: c.updatedAt,
            })),
        ),
      ),
      ...db.conversations
        .filter((c) => matches(q, c.title, ...c.messages.map((m) => m.content)))
        .map((c): SearchResult => ({
          id: c.id,
          kind: "CONVERSATION",
          title: c.title,
          snippet: snippet(c.messages.map((m) => m.content).join(" "), q),
          context: c.workspaceName ?? "AI Tutor",
          href: c.workspaceId ? `/workspace/${c.workspaceId}/chat?c=${c.id}` : `/tutor?c=${c.id}`,
          updatedAt: c.updatedAt,
        })),
      ...db.generated
        .filter((g) => matches(q, g.title, g.content))
        .map((g): SearchResult => ({
          id: g.id,
          kind: "GENERATED",
          title: g.title,
          snippet: snippet(g.content, q),
          context: workspaceName(g.workspaceId),
          href: `/workspace/${g.workspaceId}/summaries?item=${g.id}`,
          updatedAt: g.createdAt,
        })),
    ];

    return clone(kinds?.length ? results.filter((r) => kinds.includes(r.kind)) : results);
  },

  async getRecentSearches() {
    await delay(150);
    return [...getDb().recentSearches];
  },

  async clearRecentSearches() {
    await delay(150);
    getDb().recentSearches = [];
  },
};

export const mockNotificationApi: NotificationApi = {
  async getNotifications() {
    await delay(300);
    return clone(getDb().notifications);
  },
  async markRead(id) {
    await delay(100);
    const notification = getDb().notifications.find((n) => n.id === id);
    if (notification) notification.read = true;
  },
  async markAllRead() {
    await delay(200);
    getDb().notifications.forEach((n) => (n.read = true));
  },
};

export const mockDashboardApi: DashboardApi = {
  async getSummary() {
    await delay(500);
    const db = getDb();
    const quiz = db.quizzes[0];
    const deck = db.decks[0];
    const reviewDeck = db.decks.find((d) => d.cards.some((c) => c.status === "REVIEW"));
    const nextActivity = db.classrooms
      .flatMap((c) => c.chapters.flatMap((ch) => ch.lessons.map((l) => ({ c, l }))))
      .find(({ l }) => l.activities.some((a) => !a.completed));

    return {
      streakDays: 6,
      studyMinutesThisWeek: 345,
      continueLearning: [
        ...(deck
          ? [{
              id: deck.id,
              kind: "FLASHCARDS" as const,
              title: deck.title,
              context: db.workspaces.find((w) => w.id === deck.workspaceId)?.name ?? "",
              progress: Math.round((deck.knownCount / Math.max(1, deck.cardCount)) * 100),
              href: `/workspace/${deck.workspaceId}/flashcards/${deck.id}`,
            }]
          : []),
        ...(nextActivity
          ? [{
              id: nextActivity.l.id,
              kind: "LESSON" as const,
              title: nextActivity.l.title,
              context: nextActivity.c.name,
              progress: nextActivity.c.myProgress ?? 0,
              href: `/classroom/${nextActivity.c.id}?lesson=${nextActivity.l.id}`,
            }]
          : []),
        ...(quiz
          ? [{
              id: quiz.id,
              kind: "QUIZ" as const,
              title: quiz.title,
              context: db.workspaces.find((w) => w.id === quiz.workspaceId)?.name ?? "",
              progress: quiz.bestScore ?? 0,
              href: `/workspace/${quiz.workspaceId}/quizzes/${quiz.id}`,
            }]
          : []),
      ],
      recommended: [
        ...(quiz && (quiz.bestScore ?? 0) < 80
          ? [{
              id: `rec_${quiz.id}`,
              title: `Retake “${quiz.title}”`,
              reason: `Your best score is ${quiz.bestScore ?? 0}%. Aim for 80%+.`,
              kind: "QUIZ" as const,
              estimatedMinutes: 8,
              href: `/workspace/${quiz.workspaceId}/quizzes/${quiz.id}`,
            }]
          : []),
        ...(reviewDeck
          ? [{
              id: `rec_${reviewDeck.id}`,
              title: `Review cards in “${reviewDeck.title}”`,
              reason: `${reviewDeck.cards.filter((c) => c.status === "REVIEW").length} cards are marked for review.`,
              kind: "FLASHCARDS" as const,
              estimatedMinutes: 5,
              href: `/workspace/${reviewDeck.workspaceId}/flashcards/${reviewDeck.id}`,
            }]
          : []),
        {
          id: "rec_transactions",
          title: "Summarize “Transactions and ACID”",
          reason: "Added 6 days ago and you haven't studied it yet.",
          kind: "REVIEW",
          estimatedMinutes: 3,
          href: "/workspace/ws_db/sources/src_db_transactions",
        },
      ],
    };
  },
};
