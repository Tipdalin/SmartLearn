import { CircleAlert, CircleCheck, LoaderCircle, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SOURCE_STATUS_LABELS } from "@/lib/constants/sources";
import type { SourceStatus } from "@/types";

const config = {
  UPLOADING: { tone: "info", icon: Upload, spin: false },
  PROCESSING: { tone: "warning", icon: LoaderCircle, spin: true },
  READY: { tone: "success", icon: CircleCheck, spin: false },
  FAILED: { tone: "danger", icon: CircleAlert, spin: false },
} as const;

/** Status uses icon + text + color so it never relies on color alone. */
export function SourceStatusBadge({ status, progress }: { status: SourceStatus; progress?: number }) {
  const { tone, icon: Icon, spin } = config[status];
  const showProgress = (status === "UPLOADING" || status === "PROCESSING") && progress !== undefined;
  return (
    <Badge tone={tone}>
      <Icon className={spin ? "animate-spin" : undefined} aria-hidden />
      {SOURCE_STATUS_LABELS[status]}
      {showProgress && <span className="tabular-nums">{progress}%</span>}
    </Badge>
  );
}
