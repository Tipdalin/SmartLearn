import {
  FileAudio,
  FileCode,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Globe,
  MonitorPlay,
  Presentation,
  Sheet,
  type LucideIcon,
} from "lucide-react";
import { SOURCE_TYPE_LABELS } from "@/lib/constants/sources";
import { cn } from "@/lib/utils/cn";
import type { MaterialType, SourceType } from "@/types";

const icons: Record<SourceType, LucideIcon> = {
  PDF: FileText,
  DOCX: FileText,
  PPTX: Presentation,
  TXT: FileText,
  MARKDOWN: FileCode,
  XLSX: FileSpreadsheet,
  CSV: Sheet,
  IMAGE: FileImage,
  URL: Globe,
  YOUTUBE: MonitorPlay,
  AUDIO: FileAudio,
  VIDEO: FileVideo,
};

/** Type-group tint, always paired with the icon shape and a text label. */
const tints: Record<SourceType, string> = {
  PDF: "bg-danger-soft text-danger",
  DOCX: "bg-info-soft text-info",
  PPTX: "bg-warning-soft text-warning",
  TXT: "bg-surface-secondary text-fg-secondary",
  MARKDOWN: "bg-surface-secondary text-fg-secondary",
  XLSX: "bg-success-soft text-success",
  CSV: "bg-success-soft text-success",
  IMAGE: "bg-primary-soft text-primary",
  URL: "bg-info-soft text-info",
  YOUTUBE: "bg-danger-soft text-danger",
  AUDIO: "bg-primary-soft text-primary",
  VIDEO: "bg-primary-soft text-primary",
};

const sizes = { sm: "size-8 [&_svg]:size-4", md: "size-10 [&_svg]:size-5", lg: "size-12 [&_svg]:size-6" } as const;

export function SourceTypeIcon({
  type,
  size = "md",
  className,
}: {
  type: SourceType | MaterialType;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const Icon = icons[type];
  return (
    <span
      className={cn("flex shrink-0 items-center justify-center rounded-md", sizes[size], tints[type], className)}
      title={SOURCE_TYPE_LABELS[type]}
    >
      <Icon aria-hidden />
      <span className="sr-only">{SOURCE_TYPE_LABELS[type]}</span>
    </span>
  );
}
