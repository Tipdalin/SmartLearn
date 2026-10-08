import type { NoteApi } from "@/lib/api/note";
import type { Note } from "@/types";
import { getDb, syncWorkspaceCounts } from "../db";
import { clone, createId, delay, notFound, nowIso } from "../utils";

function find(id: string) {
  return getDb().notes.find((n) => n.id === id) ?? notFound("Note");
}

export const mockNoteApi: NoteApi = {
  async getNotes(workspaceId) {
    await delay();
    return clone(
      getDb()
        .notes.filter((n) => n.workspaceId === workspaceId)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    );
  },

  async createNote(data) {
    await delay(400);
    const now = nowIso();
    const note: Note = {
      id: createId("note"),
      workspaceId: data.workspaceId,
      title: data.title,
      content: data.content,
      tags: data.tags ?? [],
      sourceIds: data.sourceIds ?? [],
      generatedBy: data.generatedBy,
      isFavorite: false,
      createdAt: now,
      updatedAt: now,
    };
    getDb().notes.unshift(note);
    syncWorkspaceCounts(note.workspaceId);
    return clone(note);
  },

  async updateNote(noteId, data) {
    await delay(300);
    const note = find(noteId);
    Object.assign(note, data, { updatedAt: nowIso() });
    return clone(note);
  },

  async deleteNote(noteId) {
    await delay(300);
    const db = getDb();
    const note = find(noteId);
    db.notes = db.notes.filter((n) => n.id !== noteId);
    syncWorkspaceCounts(note.workspaceId);
  },
};
