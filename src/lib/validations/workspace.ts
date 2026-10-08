import { z } from "zod";

export const WORKSPACE_COLORS = ["indigo", "sky", "emerald", "amber", "rose", "violet"] as const;

export const workspaceSchema = z.object({
  name: z.string().trim().min(2, "Give your workspace a name").max(60, "Keep it under 60 characters"),
  description: z.string().trim().max(240, "Keep it under 240 characters"),
  color: z.enum(WORKSPACE_COLORS),
});
export type WorkspaceValues = z.infer<typeof workspaceSchema>;

export const noteSchema = z.object({
  title: z.string().trim().min(1, "Add a title").max(120),
  content: z.string().max(20_000),
  tags: z.string().max(200),
  sourceIds: z.array(z.string()),
});
export type NoteValues = z.infer<typeof noteSchema>;

export const linkSourceSchema = z.object({
  url: z.url("Enter a valid URL, starting with https://"),
  title: z.string().trim().max(120),
});
export type LinkSourceValues = z.infer<typeof linkSourceSchema>;

const YOUTUBE_PATTERN = /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch\?v=|shorts\/|embed\/)|youtu\.be\/)[\w-]{6,}/i;

export const youtubeSourceSchema = z.object({
  url: z.string().trim().regex(YOUTUBE_PATTERN, "Enter a YouTube link, e.g. https://youtu.be/…"),
  title: z.string().trim().max(120),
});
export type YoutubeSourceValues = z.infer<typeof youtubeSourceSchema>;

/** Splits a comma-separated tag input into clean, unique tags. */
export function parseTags(input: string) {
  return [...new Set(input.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 10);
}
