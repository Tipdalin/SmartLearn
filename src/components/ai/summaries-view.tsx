"use client";

import { ArrowLeft, BookMarked, Sparkles, Trash2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ListSkeleton } from "@/components/shared/page-skeleton";
import { RelativeTime } from "@/components/shared/misc";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDeleteGenerated, useGenerated } from "@/features/learning/queries";
import { useSources } from "@/features/sources/queries";
import { GENERATION_TYPE_LABELS, TEXT_GENERATION_TYPES } from "@/lib/constants/generation";
import { cn } from "@/lib/utils/cn";
import type { GenerationType } from "@/types";
import { GenerateDialog } from "./generate-dialog";
import { GeneratedContentView } from "./generated-content-view";

export function SummariesView({ workspaceId }: { workspaceId: string }) {
  const searchParams = useSearchParams();
  const generated = useGenerated(workspaceId);
  const sources = useSources(workspaceId);
  const remove = useDeleteGenerated(workspaceId);
  const [selectedId, setSelectedId] = useState<string | null>(searchParams.get("item"));
  const [type, setType] = useState<GenerationType | "all">("all");
  const [generateOpen, setGenerateOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const items = useMemo(
    () =>
      (generated.data ?? [])
        .filter((g) => TEXT_GENERATION_TYPES.includes(g.type))
        .filter((g) => type === "all" || g.type === type),
    [generated.data, type],
  );
  const selected = items.find((g) => g.id === selectedId) ?? (selectedId ? null : items[0] ?? null);
  const sourceTitle = (id: string) => sources.data?.find((s) => s.id === id)?.title;

  if (generated.isError) return <ErrorState onRetry={() => generated.refetch()} />;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-fg">Summaries & study material</h2>
          <p className="text-sm text-fg-muted">Summaries, notes, key concepts and study guides generated from your sources.</p>
        </div>
        <Button onClick={() => setGenerateOpen(true)}>
          <Sparkles aria-hidden /> Generate
        </Button>
      </div>

      {generated.isPending ? (
        <ListSkeleton rows={4} className="h-20" />
      ) : (generated.data ?? []).filter((g) => TEXT_GENERATION_TYPES.includes(g.type)).length === 0 ? (
        <EmptyState
          icon={BookMarked}
          title="Nothing generated yet"
          description="Pick some sources and let AI create a summary, study guide, definitions list and more."
          action={
            <Button onClick={() => setGenerateOpen(true)}>
              <Sparkles aria-hidden /> Generate your first summary
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          <div className={cn("flex flex-col gap-3", selected && "max-lg:hidden")}>
            <Select value={type} onValueChange={(v) => setType(v as GenerationType | "all")}>
              <SelectTrigger aria-label="Filter by type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {TEXT_GENERATION_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {GENERATION_TYPE_LABELS[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ul className="flex flex-col gap-1">
              {items.map((g) => {
                const active = selected?.id === g.id;
                return (
                  <li key={g.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(g.id)}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "flex w-full flex-col gap-1 rounded-md border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active ? "border-primary-300 bg-primary-soft/50" : "border-transparent hover:bg-surface-hover",
                      )}
                    >
                      <Badge tone="primary" className="w-fit">
                        {GENERATION_TYPE_LABELS[g.type]}
                      </Badge>
                      <span className="line-clamp-2 text-sm font-medium text-fg">{g.title}</span>
                      <RelativeTime date={g.createdAt} className="text-xs text-fg-muted" />
                    </button>
                  </li>
                );
              })}
              {items.length === 0 && <p className="py-6 text-center text-sm text-fg-muted">No items of this type.</p>}
            </ul>
          </div>

          <div className={cn("min-w-0", !selected && "max-lg:hidden")}>
            {selected ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setSelectedId(null)}>
                    <ArrowLeft aria-hidden /> All items
                  </Button>
                  <Button variant="ghost" size="sm" className="ml-auto text-fg-muted" onClick={() => setConfirmDelete(true)}>
                    <Trash2 aria-hidden /> Delete
                  </Button>
                </div>
                <GeneratedContentView
                  key={selected.id}
                  item={selected}
                  sourceTitles={selected.sourceIds.map(sourceTitle).filter((t): t is string => Boolean(t))}
                />
              </div>
            ) : (
              <p className="py-10 text-center text-sm text-fg-muted">Select an item to view it.</p>
            )}
          </div>
        </div>
      )}

      <GenerateDialog workspaceId={workspaceId} open={generateOpen} onOpenChange={setGenerateOpen} types={TEXT_GENERATION_TYPES} />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this item?"
        description={`“${selected?.title}” will be deleted. Notes you saved from it are kept.`}
        confirmLabel="Delete"
        destructive
        loading={remove.isPending}
        onConfirm={() =>
          selected &&
          remove.mutate(selected.id, {
            onSuccess: () => {
              setConfirmDelete(false);
              setSelectedId(null);
            },
          })
        }
      />
    </div>
  );
}
