import { FileAudio, FileText, FileVideo, Globe, Image as ImageIcon, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SOURCE_TYPE_LABELS } from "@/lib/constants/sources";
import { formatDuration } from "@/lib/utils/format";
import type { SourceDetail } from "@/types";

function youtubeId(url: string) {
  const match = url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{6,})/);
  return match?.[1] ?? null;
}

/**
 * Type-aware preview. Real file previews will stream from the backend's
 * storage service; until then documents show a metadata placeholder.
 */
export function SourcePreview({ source }: { source: SourceDetail }) {
  if (source.type === "YOUTUBE" && source.url) {
    const id = youtubeId(source.url);
    if (id) {
      return (
        <div className="aspect-video overflow-hidden rounded-lg border border-border bg-surface-secondary">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}`}
            title={source.title}
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            className="size-full"
          />
        </div>
      );
    }
  }

  const Icon =
    source.type === "URL"
      ? Globe
      : source.type === "IMAGE"
        ? ImageIcon
        : source.type === "AUDIO"
          ? FileAudio
          : source.type === "VIDEO"
            ? FileVideo
            : FileText;

  const detail = source.durationSeconds
    ? `Duration ${formatDuration(source.durationSeconds)}`
    : source.pageCount
      ? `${source.pageCount} ${source.type === "PPTX" ? "slides" : "pages"}`
      : SOURCE_TYPE_LABELS[source.type];

  return (
    <div className="flex aspect-[4/3] max-h-96 w-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-surface-secondary/60 p-6 text-center sm:aspect-video">
      <Icon className="size-10 text-fg-muted" aria-hidden />
      <div>
        <p className="text-sm font-medium text-fg">{source.fileName ?? source.title}</p>
        <p className="text-xs text-fg-muted">{detail}</p>
      </div>
      {source.url ? (
        <Button asChild variant="outline" size="sm">
          <a href={source.url} target="_blank" rel="noreferrer">
            Open original <ExternalLink aria-hidden />
          </a>
        </Button>
      ) : (
        <p className="max-w-xs text-xs text-fg-muted">An inline preview will appear here once file storage is connected.</p>
      )}
    </div>
  );
}
