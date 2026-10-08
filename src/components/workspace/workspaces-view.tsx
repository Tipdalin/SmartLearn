"use client";

import { FolderOpen, Plus, SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import { CardGridSkeleton } from "@/components/shared/page-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { QueryState } from "@/components/shared/query-state";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SegmentedList, SegmentedTrigger, Tabs } from "@/components/ui/tabs";
import { useWorkspaces } from "@/features/workspace/queries";
import type { Workspace } from "@/types";
import { WorkspaceCard } from "./workspace-card";
import { WorkspaceFormDialog } from "./workspace-form-dialog";

type Sort = "recent" | "name" | "progress";
type Filter = "all" | "favorites";

const sorters: Record<Sort, (a: Workspace, b: Workspace) => number> = {
  recent: (a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt),
  name: (a, b) => a.name.localeCompare(b.name),
  progress: (a, b) => b.progress - a.progress,
};

export function WorkspacesView() {
  const workspaces = useWorkspaces();
  const [createOpen, setCreateOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("recent");
  const [filter, setFilter] = useState<Filter>("all");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (workspaces.data ?? [])
      .filter((w) => filter === "all" || w.isFavorite)
      .filter((w) => !q || `${w.name} ${w.description}`.toLowerCase().includes(q))
      .sort(sorters[sort]);
  }, [workspaces.data, query, sort, filter]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My Workspaces"
        description="Personal learning spaces for each course, topic or project."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus aria-hidden /> New workspace
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={query} onValueChange={setQuery} placeholder="Search workspaces" className="sm:max-w-xs sm:flex-1" />
        <div className="flex items-center gap-2 sm:ml-auto">
          <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
            <SegmentedList aria-label="Filter workspaces">
              <SegmentedTrigger value="all">All</SegmentedTrigger>
              <SegmentedTrigger value="favorites">Favorites</SegmentedTrigger>
            </SegmentedList>
          </Tabs>
          <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
            <SelectTrigger className="w-40" aria-label="Sort by">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Recently opened</SelectItem>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="progress">Mastery</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <QueryState
        query={workspaces}
        loading={<CardGridSkeleton count={6} className="h-44" />}
        isEmpty={(d) => d.length === 0}
        empty={
          <EmptyState
            icon={FolderOpen}
            title="No workspaces yet."
            description="Create your first workspace to collect sources and study with AI."
            action={
              <Button onClick={() => setCreateOpen(true)}>
                <Plus aria-hidden /> Create your first workspace
              </Button>
            }
          />
        }
      >
        {() =>
          visible.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No matching workspaces"
              description="Try a different search or filter."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((w) => (
                <li key={w.id} className="flex">
                  <div className="flex-1 [&>*]:h-full">
                    <WorkspaceCard workspace={w} />
                  </div>
                </li>
              ))}
            </ul>
          )
        }
      </QueryState>

      <WorkspaceFormDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
