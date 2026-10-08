import type { SourceStatus, SourceType } from "@/types";

export const SOURCE_TYPE_LABELS: Record<SourceType, string> = {
  PDF: "PDF",
  DOCX: "Word",
  PPTX: "Slides",
  TXT: "Text",
  MARKDOWN: "Markdown",
  XLSX: "Spreadsheet",
  CSV: "CSV",
  IMAGE: "Image",
  URL: "Web page",
  YOUTUBE: "YouTube",
  AUDIO: "Audio",
  VIDEO: "Video",
};

export const SOURCE_STATUS_LABELS: Record<SourceStatus, string> = {
  UPLOADING: "Uploading",
  PROCESSING: "Processing",
  READY: "Ready",
  FAILED: "Failed",
};

const EXTENSION_TO_TYPE: Record<string, SourceType> = {
  pdf: "PDF",
  doc: "DOCX",
  docx: "DOCX",
  ppt: "PPTX",
  pptx: "PPTX",
  txt: "TXT",
  md: "MARKDOWN",
  markdown: "MARKDOWN",
  xls: "XLSX",
  xlsx: "XLSX",
  csv: "CSV",
  png: "IMAGE",
  jpg: "IMAGE",
  jpeg: "IMAGE",
  gif: "IMAGE",
  webp: "IMAGE",
  mp3: "AUDIO",
  wav: "AUDIO",
  m4a: "AUDIO",
  ogg: "AUDIO",
  webm: "AUDIO",
  mp4: "VIDEO",
  mov: "VIDEO",
  mkv: "VIDEO",
};

export function getSourceTypeFromFile(fileName: string, mimeType = ""): SourceType | null {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (EXTENSION_TO_TYPE[ext]) return EXTENSION_TO_TYPE[ext];
  if (mimeType.startsWith("image/")) return "IMAGE";
  if (mimeType.startsWith("audio/")) return "AUDIO";
  if (mimeType.startsWith("video/")) return "VIDEO";
  return null;
}

export const DOCUMENT_ACCEPT = ".pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.markdown,.xls,.xlsx,.csv,image/*";
export const AUDIO_ACCEPT = "audio/*,.mp3,.wav,.m4a,.ogg";
export const VIDEO_ACCEPT = "video/*,.mp4,.mov,.mkv";

/** 200 MB — matches the planned gateway multipart limit. */
export const MAX_UPLOAD_BYTES = 200 * 1024 * 1024;

export function isMediaSource(type: SourceType) {
  return type === "YOUTUBE" || type === "AUDIO" || type === "VIDEO";
}
