"use client";

import { ArrowLeft, Ellipsis, Pencil, Plus, Search, Sparkles, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState } from "@/components/shared/states";
import { AddSourceDialog } from "@/components/sources/add-source-dialog";
import { GenerateDialog } from "@/components/ai/generate-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip } from "@/components/ui/primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteWorkspace, useToggleFavoriteWorkspace, useWorkspace } from "@/features/workspace/queries";
import { ApiError } from "@/lib/api/http";
import { cn } from "@/lib/utils/cn";
import { WorkspaceFormDialog } from "./workspace-form-dialog";
import { WorkspaceMonogram } from "./workspace-color";
import { WorkspaceTabsNav } from "./workspace-nav";
import { WorkspaceSearchDialog } from "./workspace-search-dialog";

type DialogName = "edit" | "add-source" | "generate" | "delete" | "search" | null;

export function WorkspaceHeader({ workspaceId }: { workspaceId: string }) {
  const { data: workspace, isPending, isError, error, refetch } = useWorkspace(workspaceId);
  const toggleFavorite = useToggleFavoriteWorkspace();
  const remove = useDeleteWorkspace();
  const [dialog, setDialog] = useState<DialogName>(null);
  const close = (open: boolean) => !open && setDialog(null);

  if (isPending) return <WorkspaceHeaderSkeleton />;

  if (isError) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <ErrorState
          title={notFound ? "Workspace not found" : "Something went wrong."}
          description={notFound ? "It may have been deleted, or the link is wrong." : "We couldn't load this workspace. Try again."}
          onRetry={notFound ? undefined : () => refetch()}
        />
        {notFound && (
          <div className="mt-4 text-center">
            <Button asChild variant="outline">
              <Link href="/workspace">Back to workspaces</Link>
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="border-b border-border bg-surface">
      <div className="flex flex-col gap-3 px-4 pt-4 sm:px-6 lg:px-8 lg:pb-4">
        <Link
          href="/workspace"
          className="inline-flex w-fit items-center gap-1 rounded-sm text-xs font-medium text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-3.5" aria-hidden /> All workspaces
        </Link>
        <div className="flex items-start gap-3">
          <WorkspaceMonogram name={workspace.name} color={workspace.color} className="hidden sm:flex" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h1 className="truncate text-xl font-semibold tracking-tight text-fg">{workspace.name}</h1>
              <Tooltip content={workspace.isFavorite ? "Remove from favorites" : "Add to favorites"}>
                <button
                  type="button"
                  onClick={() => toggleFavorite.mutate({ id: workspace.id, isFavorite: !workspace.isFavorite })}
                  aria-pressed={workspace.isFavorite}
                  aria-label="Favorite"
                  className="rounded-md p-1.5 text-fg-muted hover:bg-surface-hover hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Star className={cn("size-4", workspace.isFavorite && "fill-warning text-warning")} aria-hidden />
                </button>
              </Tooltip>
            </div>
            {workspace.description && <p className="mt-0.5 line-clamp-2 text-sm text-fg-muted">{workspace.description}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Button variant="outline" size="icon" onClick={() => setDialog("search")} aria-label="Search this workspace" className="sm:hidden">
              <Search aria-hidden />
            </Button>
            <Button variant="outline" onClick={() => setDialog("search")} className="hidden text-fg-muted sm:inline-flex">
              <Search aria-hidden /> Search
            </Button>
            <Button onClick={() => setDialog("add-source")} className="hidden md:inline-flex">
              <Plus aria-hidden /> Add source
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="More workspace actions">
                  <Ellipsis aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={() => setDialog("add-source")}>
                  <Plus aria-hidden /> Add source
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setDialog("generate")}>
                  <Sparkles aria-hidden /> Generate study material
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setDialog("edit")}>
                  <Pencil aria-hidden /> Edit details
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem destructive onSelect={() => setDialog("delete")}>
                  <Trash2 aria-hidden /> Delete workspace
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <WorkspaceTabsNav workspaceId={workspaceId} />
      </div>

      <WorkspaceFormDialog open={dialog === "edit"} onOpenChange={close} workspace={workspace} />
      <AddSourceDialog workspaceId={workspaceId} open={dialog === "add-source"} onOpenChange={close} />
      <GenerateDialog workspaceId={workspaceId} open={dialog === "generate"} onOpenChange={close} />
      <WorkspaceSearchDialog workspaceId={workspaceId} open={dialog === "search"} onOpenChange={close} />
      <ConfirmDialog
        open={dialog === "delete"}
        onOpenChange={close}
        title={`Delete “${workspace.name}”?`}
        description="All sources, notes, chats, quizzes and flashcards in this workspace will be permanently deleted. This can't be undone."
        confirmLabel="Delete workspace"
        destructive
        loading={remove.isPending}
        onConfirm={() => remove.mutate(workspace.id)}
      />
    </div>
  );
}

export function WorkspaceHeaderSkeleton() {
  return (
    <div className="flex flex-col gap-3 border-b border-border bg-surface px-4 py-4 sm:px-6 lg:px-8">
      <Skeleton className="h-3.5 w-28" />
      <div className="flex items-center gap-3">
        <Skeleton className="hidden size-10 sm:block" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
      </div>
    </div>
  );
}
