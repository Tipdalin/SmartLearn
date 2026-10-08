"use client";

import { FileText, StickyNote, Star } from "lucide-react";
import Link from "next/link";
import { RelativeTime } from "@/components/shared/misc";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/primitives";
import { useToggleFavoriteWorkspace } from "@/features/workspace/queries";
import { cn } from "@/lib/utils/cn";
import { pluralize } from "@/lib/utils/format";
import type { Workspace } from "@/types";
import { WorkspaceMonogram } from "./workspace-color";

export function WorkspaceCard({ workspace }: { workspace: Workspace }) {
  const toggleFavorite = useToggleFavoriteWorkspace();

  return (
    <Card interactive className="group relative flex flex-col gap-4 p-4">
      <div className="flex items-start gap-3">
        <WorkspaceMonogram name={workspace.name} color={workspace.color} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-fg">
            {/* Stretched link makes the whole card clickable while keeping one tab stop. */}
            <Link
              href={`/workspace/${workspace.id}`}
              className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
            >
              {workspace.name}
            </Link>
          </h3>
          <p className="mt-0.5 line-clamp-2 text-sm text-fg-muted">{workspace.description || "No description"}</p>
        </div>
        <button
          type="button"
          onClick={() => toggleFavorite.mutate({ id: workspace.id, isFavorite: !workspace.isFavorite })}
          aria-pressed={workspace.isFavorite}
          aria-label={workspace.isFavorite ? `Remove ${workspace.name} from favorites` : `Add ${workspace.name} to favorites`}
          className="relative z-10 -m-1 rounded-md p-1.5 text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Star className={cn("size-4", workspace.isFavorite && "fill-warning text-warning")} aria-hidden />
        </button>
      </div>

      <div className="flex items-center gap-4 text-xs text-fg-muted">
        <span className="inline-flex items-center gap-1.5">
          <FileText className="size-3.5" aria-hidden />
          {pluralize(workspace.sourceCount, "source")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <StickyNote className="size-3.5" aria-hidden />
          {pluralize(workspace.noteCount, "note")}
        </span>
      </div>

      <div className="mt-auto flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-fg-muted">
            Opened <RelativeTime date={workspace.lastOpenedAt} />
          </span>
          <span className="font-medium text-fg-secondary">{workspace.progress}% mastered</span>
        </div>
        <Progress value={workspace.progress} label={`${workspace.name} mastery`} />
      </div>
    </Card>
  );
}
