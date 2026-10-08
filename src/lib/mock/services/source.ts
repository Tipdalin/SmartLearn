import { getSourceTypeFromFile } from "@/lib/constants/sources";
import type { SourceApi } from "@/lib/api/source";
import type { Source, SourceDetail, SourceType } from "@/types";
import { getDb, syncWorkspaceCounts } from "../db";
import { clone, createId, delay, notFound, nowIso } from "../utils";

function find(id: string) {
  return getDb().sources.find((s) => s.id === id) ?? notFound("Source");
}

/** Strip detail-only fields for list responses. */
function toSummary(d: SourceDetail): Source {
  return clone({
    id: d.id,
    workspaceId: d.workspaceId,
    title: d.title,
    type: d.type,
    status: d.status,
    progress: d.progress,
    errorMessage: d.errorMessage,
    tags: d.tags,
    url: d.url,
    fileName: d.fileName,
    sizeBytes: d.sizeBytes,
    pageCount: d.pageCount,
    durationSeconds: d.durationSeconds,
    createdAt: d.createdAt,
    updatedAt: d.updatedAt,
  });
}

/**
 * Simulates the backend ingestion pipeline:
 * UPLOADING → PROCESSING → READY (or FAILED for files named "*corrupt*").
 */
function simulateProcessing(source: SourceDetail, shouldFail: boolean) {
  const tick = () => {
    const current = getDb().sources.find((s) => s.id === source.id);
    if (!current) return;
    const progress = Math.min(100, (current.progress ?? 0) + 18 + Math.round(Math.random() * 12));

    if (current.status === "UPLOADING") {
      current.progress = progress;
      if (progress >= 100) {
        current.status = "PROCESSING";
        current.progress = 0;
      }
    } else if (current.status === "PROCESSING") {
      current.progress = progress;
      if (shouldFail && progress > 50) {
        current.status = "FAILED";
        current.errorMessage = "We couldn't extract text from this file. Try re-exporting it and uploading again.";
        current.progress = undefined;
        return;
      }
      if (progress >= 100) {
        Object.assign(current, buildProcessedContent(current), { status: "READY", progress: undefined });
        return;
      }
    } else {
      return;
    }
    current.updatedAt = nowIso();
    setTimeout(tick, 900);
  };
  setTimeout(tick, 900);
}

function buildProcessedContent(source: SourceDetail): Partial<SourceDetail> {
  const topic = source.title.replace(/\.[a-z0-9]+$/i, "");
  return {
    summary: `This source covers ${topic}. The AI extracted its main sections, key terms and definitions so you can chat with it, generate notes, or build a quiz.`,
    topics: [topic],
    keywords: topic.split(/\s+/).filter((w) => w.length > 3).slice(0, 5),
    concepts: [`Core ideas of ${topic}`],
    definitions: [],
    sections: [
      {
        id: createId("sec"),
        heading: "Overview",
        locator: source.type === "YOUTUBE" || source.type === "AUDIO" || source.type === "VIDEO" ? "00:00" : "p. 1",
        content: `Extracted content from “${source.title}” will appear here once the backend ingestion service is connected.`,
      },
    ],
    wordCount: 1200 + Math.round(Math.random() * 4000),
    language: "English",
  };
}

function createSource(base: Pick<SourceDetail, "workspaceId" | "title" | "type" | "tags"> & Partial<SourceDetail>) {
  const now = nowIso();
  const source: SourceDetail = {
    id: createId("src"),
    status: "UPLOADING",
    progress: 0,
    summary: "",
    topics: [],
    keywords: [],
    concepts: [],
    definitions: [],
    sections: [],
    createdAt: now,
    updatedAt: now,
    ...base,
  };
  const db = getDb();
  db.sources.unshift(source);
  syncWorkspaceCounts(source.workspaceId);
  return source;
}

export const mockSourceApi: SourceApi = {
  async getSources(workspaceId) {
    await delay();
    return getDb()
      .sources.filter((s) => s.workspaceId === workspaceId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(toSummary);
  },

  async getRecentSources(limit = 5) {
    await delay();
    return [...getDb().sources]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, limit)
      .map(toSummary);
  },

  async getSource(sourceId) {
    await delay(400);
    return clone(find(sourceId));
  },

  async uploadFile({ workspaceId, file, tags = [] }) {
    await delay(500);
    const type: SourceType = getSourceTypeFromFile(file.name, file.type) ?? "TXT";
    const source = createSource({
      workspaceId,
      title: file.name.replace(/\.[a-z0-9]+$/i, ""),
      type,
      tags,
      fileName: file.name,
      sizeBytes: file.size,
    });
    simulateProcessing(source, /corrupt/i.test(file.name));
    return toSummary(source);
  },

  async addLink({ workspaceId, type, url, title, tags = [] }) {
    await delay(500);
    const fallbackTitle = type === "YOUTUBE" ? "YouTube video" : new URL(url).hostname;
    const source = createSource({ workspaceId, title: title || fallbackTitle, type, tags, url, status: "PROCESSING" });
    simulateProcessing(source, false);
    return toSummary(source);
  },

  async updateSource(sourceId, data) {
    await delay(300);
    const source = find(sourceId);
    Object.assign(source, data, { updatedAt: nowIso() });
    return toSummary(source);
  },

  async retrySource(sourceId) {
    await delay(300);
    const source = find(sourceId);
    Object.assign(source, { status: "PROCESSING", progress: 0, errorMessage: undefined, updatedAt: nowIso() });
    simulateProcessing(source, false);
    return toSummary(source);
  },

  async deleteSource(sourceId) {
    await delay(300);
    const db = getDb();
    const source = find(sourceId);
    db.sources = db.sources.filter((s) => s.id !== sourceId);
    db.notes.forEach((n) => (n.sourceIds = n.sourceIds.filter((id) => id !== sourceId)));
    syncWorkspaceCounts(source.workspaceId);
  },
};
