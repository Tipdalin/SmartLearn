import type { WorkspaceApi } from "@/lib/api/workspace";
import type { Workspace } from "@/types";
import { getDb } from "../db";
import { clone, createId, delay, notFound, nowIso } from "../utils";

function find(id: string) {
  return getDb().workspaces.find((w) => w.id === id) ?? notFound("Workspace");
}

export const mockWorkspaceApi: WorkspaceApi = {
  async getWorkspaces() {
    await delay();
    return clone(
      [...getDb().workspaces].sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt)),
    );
  },

  async getWorkspace(id) {
    await delay(300);
    const workspace = find(id);
    workspace.lastOpenedAt = nowIso();
    return clone(workspace);
  },

  async getWorkspaceStats(id) {
    await delay(400);
    find(id);
    const db = getDb();
    const sources = db.sources.filter((s) => s.workspaceId === id);
    const quizzes = db.quizzes.filter((q) => q.workspaceId === id);
    const scored = quizzes.filter((q) => q.bestScore !== null);
    return {
      sources: sources.length,
      readySources: sources.filter((s) => s.status === "READY").length,
      notes: db.notes.filter((n) => n.workspaceId === id).length,
      conversations: db.conversations.filter((c) => c.workspaceId === id).length,
      quizzes: quizzes.length,
      flashcardDecks: db.decks.filter((d) => d.workspaceId === id).length,
      averageQuizScore: scored.length
        ? Math.round(scored.reduce((sum, q) => sum + (q.bestScore ?? 0), 0) / scored.length)
        : null,
      studyMinutesThisWeek: id === "ws_ml" ? 185 : id === "ws_db" ? 120 : 40,
    };
  },

  async createWorkspace(data) {
    await delay(600);
    const now = nowIso();
    const workspace: Workspace = {
      id: createId("ws"),
      name: data.name,
      description: data.description ?? "",
      color: data.color,
      isFavorite: false,
      sourceCount: 0,
      noteCount: 0,
      progress: 0,
      lastOpenedAt: now,
      createdAt: now,
      updatedAt: now,
    };
    getDb().workspaces.unshift(workspace);
    return clone(workspace);
  },

  async updateWorkspace(id, data) {
    await delay(300);
    const workspace = find(id);
    Object.assign(workspace, data, { updatedAt: nowIso() });
    return clone(workspace);
  },

  async deleteWorkspace(id) {
    await delay(500);
    const db = getDb();
    find(id);
    db.workspaces = db.workspaces.filter((w) => w.id !== id);
    db.sources = db.sources.filter((s) => s.workspaceId !== id);
    db.notes = db.notes.filter((n) => n.workspaceId !== id);
    db.conversations = db.conversations.filter((c) => c.workspaceId !== id);
    db.quizzes = db.quizzes.filter((q) => q.workspaceId !== id);
    db.decks = db.decks.filter((d) => d.workspaceId !== id);
    db.generated = db.generated.filter((g) => g.workspaceId !== id);
  },
};
