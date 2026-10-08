"use client";

import { BookMarked, FileText, Search, StickyNote, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { SearchInput } from "@/components/shared/search-input";
import { Dialog, DialogBody, DialogContent, DialogHeader } from "@/components/ui/dialog";
import { useGenerated } from "@/features/learning/queries";
import { useNotes } from "@/features/notes/queries";
import { useSources } from "@/features/sources/queries";

interface Hit {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  icon: LucideIcon;
}

/** Searches the current workspace's sources, notes and generated content using cached queries. */
export function WorkspaceSearchDialog({
  workspaceId,
  open,
  onOpenChange,
}: {
  workspaceId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query.trim().toLowerCase());
  const sources = useSources(workspaceId);
  const notes = useNotes(workspaceId);
  const generated = useGenerated(workspaceId);

  const hits = useMemo<Hit[]>(() => {
    if (!deferred) return [];
    const has = (...fields: string[]) => fields.some((f) => f.toLowerCase().includes(deferred));
    return [
      ...(sources.data ?? [])
        .filter((s) => has(s.title, s.tags.join(" ")))
        .map((s) => ({ id: s.id, title: s.title, subtitle: "Source", href: `/workspace/${workspaceId}/sources/${s.id}`, icon: FileText })),
      ...(notes.data ?? [])
        .filter((n) => has(n.title, n.content, n.tags.join(" ")))
        .map((n) => ({ id: n.id, title: n.title, subtitle: "Note", href: `/workspace/${workspaceId}/notes?note=${n.id}`, icon: StickyNote })),
      ...(generated.data ?? [])
        .filter((g) => has(g.title, g.content))
        .map((g) => ({
          id: g.id,
          title: g.title,
          subtitle: "Generated",
          href: g.quizId
            ? `/workspace/${workspaceId}/quizzes/${g.quizId}`
            : g.deckId
              ? `/workspace/${workspaceId}/flashcards/${g.deckId}`
              : `/workspace/${workspaceId}/summaries?item=${g.id}`,
          icon: BookMarked,
        })),
    ].slice(0, 20);
  }, [deferred, sources.data, notes.data, generated.data, workspaceId]);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setQuery("");
      }}
    >
      <DialogContent size="md" className="top-[15%] translate-y-0 data-[state=open]:animate-fade-in">
        <DialogHeader title="Search this workspace" />
        <DialogBody className="flex flex-col gap-3">
          <SearchInput value={query} onValueChange={setQuery} placeholder="Search sources, notes, summaries…" autoFocus />
          <div className="min-h-32" aria-live="polite">
            {!deferred && (
              <p className="flex items-center justify-center gap-2 py-10 text-sm text-fg-muted">
                <Search className="size-4" aria-hidden /> Start typing to search
              </p>
            )}
            {deferred && hits.length === 0 && (
              <p className="py-10 text-center text-sm text-fg-muted">No matches for “{query.trim()}”.</p>
            )}
            {hits.length > 0 && (
              <ul className="flex flex-col">
                {hits.map((hit) => (
                  <li key={`${hit.subtitle}-${hit.id}`}>
                    <Link
                      href={hit.href}
                      onClick={() => onOpenChange(false)}
                      className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <hit.icon className="size-4 shrink-0 text-fg-muted" aria-hidden />
                      <span className="min-w-0 flex-1 truncate text-sm text-fg">{hit.title}</span>
                      <span className="text-xs text-fg-muted">{hit.subtitle}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
