"use client";

import { Ellipsis, MessageSquare, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ListSkeleton } from "@/components/shared/page-skeleton";
import { RelativeTime } from "@/components/shared/misc";
import { ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useDeleteConversation } from "@/features/ai-tutor/queries";
import { cn } from "@/lib/utils/cn";
import type { Conversation } from "@/types";

interface ConversationListProps {
  conversations: Conversation[] | undefined;
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  activeId: string | null;
  onSelect: (id: string | null) => void;
  /** Show the workspace name under each conversation (global tutor). */
  showWorkspace?: boolean;
}

export function ConversationList({ conversations, isPending, isError, onRetry, activeId, onSelect, showWorkspace }: ConversationListProps) {
  const [pendingDelete, setPendingDelete] = useState<Conversation | null>(null);
  const remove = useDeleteConversation();

  return (
    <div className="flex h-full flex-col">
      <div className="p-3">
        <Button variant="outline" className="w-full justify-start" onClick={() => onSelect(null)}>
          <Plus aria-hidden /> New chat
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        <h2 className="mb-1.5 px-2 text-xs font-medium text-fg-muted">History</h2>
        {isPending && <ListSkeleton rows={5} className="h-12" />}
        {isError && <ErrorState compact onRetry={onRetry} />}
        {conversations?.length === 0 && <p className="px-2 py-6 text-center text-sm text-fg-muted">No conversations yet.</p>}
        <ul className="flex flex-col gap-0.5">
          {conversations?.map((c) => {
            const active = c.id === activeId;
            return (
              <li key={c.id} className="group relative">
                <button
                  type="button"
                  onClick={() => onSelect(c.id)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "flex w-full items-start gap-2.5 rounded-md py-2 pr-9 pl-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "bg-primary-soft" : "hover:bg-surface-hover",
                  )}
                >
                  <MessageSquare className={cn("mt-0.5 size-4 shrink-0", active ? "text-primary" : "text-fg-muted")} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-sm", active ? "font-medium text-fg" : "text-fg-secondary")}>{c.title}</span>
                    <span className="block truncate text-xs text-fg-muted">
                      {showWorkspace && `${c.workspaceName ?? "General"} · `}
                      <RelativeTime date={c.updatedAt} />
                    </span>
                  </span>
                </button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="absolute top-1.5 right-1 size-7 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100 max-md:opacity-100"
                      aria-label={`Options for ${c.title}`}
                    >
                      <Ellipsis aria-hidden />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem destructive onSelect={() => setPendingDelete(c)}>
                      <Trash2 aria-hidden /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            );
          })}
        </ul>
      </div>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete conversation?"
        description={`“${pendingDelete?.title}” and its messages will be deleted.`}
        confirmLabel="Delete"
        destructive
        loading={remove.isPending}
        onConfirm={() =>
          pendingDelete &&
          remove.mutate(pendingDelete.id, {
            onSuccess: () => {
              if (pendingDelete.id === activeId) onSelect(null);
              setPendingDelete(null);
            },
          })
        }
      />
    </div>
  );
}
