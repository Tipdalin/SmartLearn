"use client";

import { Ellipsis, MessageSquare, Pencil, RotateCcw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/primitives";
import { useDeleteSource, useRetrySource } from "@/features/sources/queries";
import { SOURCE_TYPE_LABELS } from "@/lib/constants/sources";
import { cn } from "@/lib/utils/cn";
import { formatBytes, formatDate } from "@/lib/utils/format";
import type { Source } from "@/types";
import { EditSourceDialog } from "./edit-source-dialog";
import { SourceStatusBadge } from "./source-status-badge";
import { SourceTypeIcon } from "./source-type-icon";

interface SourceCardProps {
  source: Source;
  /** Compact single-line row for dashboards and side panels. */
  variant?: "card" | "row";
}

export function SourceCard({ source, variant = "card" }: SourceCardProps) {
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const retry = useRetrySource();
  const remove = useDeleteSource();
  const href = `/workspace/${source.workspaceId}/sources/${source.id}`;
  const busy = source.status === "UPLOADING" || source.status === "PROCESSING";

  const actions = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="relative z-10" aria-label={`Actions for ${source.title}`}>
          <Ellipsis aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {source.status === "READY" && (
          <DropdownMenuItem asChild>
            <Link href={`/workspace/${source.workspaceId}/chat?source=${source.id}`}>
              <MessageSquare aria-hidden /> Ask AI about this
            </Link>
          </DropdownMenuItem>
        )}
        {source.status === "FAILED" && (
          <DropdownMenuItem onSelect={() => retry.mutate(source)}>
            <RotateCcw aria-hidden /> Retry processing
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={() => setEditing(true)}>
          <Pencil aria-hidden /> Rename & tags
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onSelect={() => setConfirmDelete(true)}>
          <Trash2 aria-hidden /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const dialogs = (
    <>
      <EditSourceDialog source={source} open={editing} onOpenChange={setEditing} />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete source?"
        description={
          <>
            “{source.title}” will be removed from this workspace. Notes linked to it are kept, but AI answers will no longer
            cite it.
          </>
        }
        confirmLabel="Delete source"
        destructive
        loading={remove.isPending}
        onConfirm={() => remove.mutate(source, { onSuccess: () => setConfirmDelete(false) })}
      />
    </>
  );

  const title = (
    <Link
      href={href}
      className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
    >
      {source.title}
    </Link>
  );

  if (variant === "row") {
    return (
      <div className="relative flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-surface-hover">
        <SourceTypeIcon type={source.type} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-fg">{title}</p>
          <p className="text-xs text-fg-muted">
            {SOURCE_TYPE_LABELS[source.type]} · {formatDate(source.createdAt)}
          </p>
        </div>
        <SourceStatusBadge status={source.status} />
        {dialogs}
      </div>
    );
  }

  return (
    <Card interactive className={cn("relative flex flex-col gap-3 p-4", source.status === "FAILED" && "border-danger/30")}>
      <div className="flex items-start gap-3">
        <SourceTypeIcon type={source.type} />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-sm font-semibold text-fg">{title}</h3>
          <p className="mt-0.5 text-xs text-fg-muted">
            {SOURCE_TYPE_LABELS[source.type]}
            {source.sizeBytes ? ` · ${formatBytes(source.sizeBytes)}` : ""} · Added {formatDate(source.createdAt)}
          </p>
        </div>
        {actions}
      </div>

      {busy && source.progress !== undefined && (
        <Progress
          value={source.progress}
          tone={source.status === "UPLOADING" ? "primary" : "warning"}
          label={`${source.title} ${source.status.toLowerCase()} progress`}
          className="h-1.5"
        />
      )}

      {source.status === "FAILED" && source.errorMessage && (
        <p className="text-xs text-danger-foreground">{source.errorMessage}</p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-1.5">
        <SourceStatusBadge status={source.status} progress={busy ? source.progress : undefined} />
        {source.tags.slice(0, 3).map((tag) => (
          <Badge key={tag} tone="outline">
            #{tag}
          </Badge>
        ))}
        {source.status === "FAILED" && (
          <Button
            variant="outline"
            size="sm"
            className="relative z-10 ml-auto h-7"
            onClick={() => retry.mutate(source)}
            loading={retry.isPending}
          >
            <RotateCcw aria-hidden /> Retry
          </Button>
        )}
      </div>
      {dialogs}
    </Card>
  );
}
