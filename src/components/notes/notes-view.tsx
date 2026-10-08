"use client";

import { Plus, Sparkles, Star, StickyNote } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ListSkeleton } from "@/components/shared/page-skeleton";
import { RelativeTime } from "@/components/shared/misc";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateNote, useNotes } from "@/features/notes/queries";
import { useSources } from "@/features/sources/queries";
import { cn } from "@/lib/utils/cn";
import { NoteEditor } from "./note-editor";

const ALL = "__all";

export function NotesView({ workspaceId }: { workspaceId: string }) {
  const searchParams = useSearchParams();
  const notes = useNotes(workspaceId);
  const sources = useSources(workspaceId);
  const create = useCreateNote();
  const [selectedId, setSelectedId] = useState<string | null>(searchParams.get("note"));
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState(ALL);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const allTags = useMemo(() => [...new Set((notes.data ?? []).flatMap((n) => n.tags))].sort(), [notes.data]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (notes.data ?? [])
      .filter((n) => !favoritesOnly || n.isFavorite)
      .filter((n) => tag === ALL || n.tags.includes(tag))
      .filter((n) => !q || `${n.title} ${n.content}`.toLowerCase().includes(q));
  }, [notes.data, query, tag, favoritesOnly]);

  const selected = notes.data?.find((n) => n.id === selectedId) ?? null;
  const readySources = (sources.data ?? []).filter((s) => s.status === "READY");

  const createNote = () =>
    create.mutate(
      { workspaceId, title: "Untitled note", content: "" },
      { onSuccess: (note) => setSelectedId(note.id) },
    );

  if (notes.isError) return <ErrorState onRetry={() => notes.refetch()} />;

  return (
    <div className="flex min-h-[calc(100dvh-14rem)] overflow-hidden rounded-lg border border-border bg-surface">
      {/* List pane — hidden on mobile while editing */}
      <div className={cn("flex w-full flex-col border-border md:w-80 md:shrink-0 md:border-r", selected && "max-md:hidden")}>
        <div className="flex flex-col gap-2 border-b border-border p-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-fg">Notes</h2>
            <Button size="sm" onClick={createNote} loading={create.isPending}>
              <Plus aria-hidden /> New note
            </Button>
          </div>
          <SearchInput value={query} onValueChange={setQuery} placeholder="Search notes" />
          <div className="flex items-center gap-2">
            <Select value={tag} onValueChange={setTag}>
              <SelectTrigger className="h-8 flex-1 text-xs" aria-label="Filter by tag">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All tags</SelectItem>
                {allTags.map((t) => (
                  <SelectItem key={t} value={t}>
                    #{t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant={favoritesOnly ? "secondary" : "outline"}
              size="sm"
              className="h-8"
              aria-pressed={favoritesOnly}
              onClick={() => setFavoritesOnly((v) => !v)}
            >
              <Star className={cn(favoritesOnly && "fill-current")} aria-hidden /> Favorites
            </Button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {notes.isPending && <ListSkeleton rows={5} className="h-16" />}
          {notes.data && visible.length === 0 && (
            <p className="px-3 py-10 text-center text-sm text-fg-muted">
              {notes.data.length === 0 ? "No notes yet." : "No notes match your filters."}
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {visible.map((n) => {
              const active = n.id === selectedId;
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(n.id)}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "flex w-full flex-col gap-1 rounded-md px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active ? "bg-primary-soft" : "hover:bg-surface-hover",
                    )}
                  >
                    <span className="flex items-center gap-1.5">
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-fg">{n.title}</span>
                      {n.generatedBy === "AI" && <Sparkles className="size-3.5 shrink-0 text-primary" aria-label="AI generated" />}
                      {n.isFavorite && <Star className="size-3.5 shrink-0 fill-warning text-warning" aria-label="Favorite" />}
                    </span>
                    <span className="line-clamp-1 text-xs text-fg-muted">
                      {n.content.replace(/[#*>`|_-]+/g, " ").trim() || "Empty note"}
                    </span>
                    <span className="flex items-center gap-2 text-xs text-fg-muted">
                      <RelativeTime date={n.updatedAt} />
                      {n.tags.slice(0, 2).map((t) => (
                        <span key={t}>#{t}</span>
                      ))}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Editor pane */}
      <div className={cn("min-w-0 flex-1", !selected && "max-md:hidden")}>
        {selected ? (
          <NoteEditor
            key={selected.id}
            note={selected}
            sources={readySources}
            onBack={() => setSelectedId(null)}
            onDeleted={() => setSelectedId(null)}
          />
        ) : (
          <div className="flex h-full items-center justify-center p-6">
            <EmptyState
              icon={StickyNote}
              title={notes.data?.length ? "Select a note" : "No notes yet."}
              description={
                notes.data?.length
                  ? "Choose a note from the list, or create a new one."
                  : "Write your own notes or save AI-generated summaries here."
              }
              action={
                <Button onClick={createNote} loading={create.isPending}>
                  <Plus aria-hidden /> New note
                </Button>
              }
              className="w-full max-w-md border-0"
            />
          </div>
        )}
      </div>
    </div>
  );
}
