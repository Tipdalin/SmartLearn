"use client";

import { FileText, Plus, SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import { CardGridSkeleton } from "@/components/shared/page-skeleton";
import { QueryState } from "@/components/shared/query-state";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SegmentedList, SegmentedTrigger, Tabs } from "@/components/ui/tabs";
import { useSources } from "@/features/sources/queries";
import { SOURCE_TYPE_LABELS } from "@/lib/constants/sources";
import type { Source, SourceType } from "@/types";
import { AddSourceDialog } from "./add-source-dialog";
import { SourceCard } from "./source-card";

type StatusFilter = "all" | "ready" | "processing" | "failed";

const statusMatch: Record<StatusFilter, (s: Source) => boolean> = {
  all: () => true,
  ready: (s) => s.status === "READY",
  processing: (s) => s.status === "UPLOADING" || s.status === "PROCESSING",
  failed: (s) => s.status === "FAILED",
};

export function SourcesView({ workspaceId }: { workspaceId: string }) {
  const sources = useSources(workspaceId);
  const [addOpen, setAddOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<SourceType | "all">("all");
  const [status, setStatus] = useState<StatusFilter>("all");

  const presentTypes = useMemo(() => [...new Set((sources.data ?? []).map((s) => s.type))], [sources.data]);
  const counts = useMemo(() => {
    const list = sources.data ?? [];
    return {
      all: list.length,
      ready: list.filter(statusMatch.ready).length,
      processing: list.filter(statusMatch.processing).length,
      failed: list.filter(statusMatch.failed).length,
    };
  }, [sources.data]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (sources.data ?? [])
      .filter(statusMatch[status])
      .filter((s) => type === "all" || s.type === type)
      .filter((s) => !q || `${s.title} ${s.tags.join(" ")}`.toLowerCase().includes(q));
  }, [sources.data, query, type, status]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-fg">Sources</h2>
          <p className="text-sm text-fg-muted">Everything the AI uses to answer questions and generate material.</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus aria-hidden /> Add source
        </Button>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchInput value={query} onValueChange={setQuery} placeholder="Search sources or tags" className="lg:max-w-xs lg:flex-1" />
        <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
          <Tabs value={status} onValueChange={(v) => setStatus(v as StatusFilter)}>
            <SegmentedList aria-label="Filter by status" className="overflow-x-auto">
              <SegmentedTrigger value="all">All {counts.all}</SegmentedTrigger>
              <SegmentedTrigger value="ready">Ready {counts.ready}</SegmentedTrigger>
              <SegmentedTrigger value="processing">Processing {counts.processing}</SegmentedTrigger>
              <SegmentedTrigger value="failed">Failed {counts.failed}</SegmentedTrigger>
            </SegmentedList>
          </Tabs>
          <Select value={type} onValueChange={(v) => setType(v as SourceType | "all")}>
            <SelectTrigger className="w-40" aria-label="Filter by type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {presentTypes.map((t) => (
                <SelectItem key={t} value={t}>
                  {SOURCE_TYPE_LABELS[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <QueryState
        query={sources}
        loading={<CardGridSkeleton count={6} className="h-36" />}
        isEmpty={(d) => d.length === 0}
        empty={
          <EmptyState
            icon={FileText}
            title="No sources yet."
            description="Upload PDFs, slides, documents, spreadsheets, images, audio or video — or paste a web or YouTube link."
            action={
              <Button onClick={() => setAddOpen(true)}>
                <Plus aria-hidden /> Add your first source
              </Button>
            }
          />
        }
      >
        {() =>
          visible.length === 0 ? (
            <EmptyState
              compact
              icon={SearchX}
              title="No sources match your filters"
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setQuery("");
                    setType("all");
                    setStatus("all");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((s) => (
                <li key={s.id} className="flex [&>*]:flex-1">
                  <SourceCard source={s} />
                </li>
              ))}
            </ul>
          )
        }
      </QueryState>

      <AddSourceDialog workspaceId={workspaceId} open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
}
