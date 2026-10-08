"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Clock, Lightbulb, SearchX } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useClearRecentSearches, useRecentSearches, useSearch } from "@/features/misc/queries";
import { queryKeys } from "@/features/query-keys";
import { cn } from "@/lib/utils/cn";
import type { SearchResultKind } from "@/types";
import {
  kindFromParam,
  MIN_QUERY_LENGTH,
  SEARCH_DEBOUNCE_MS,
  SEARCH_KINDS,
  searchKindConfig,
  SUGGESTED_SEARCHES,
} from "./search-config";
import { RESULT_ATTR, resultCountLabel, SearchResultGroups, SearchResultsSkeleton } from "./search-results";

function buildSearchUrl(pathname: string, query: string, kind: SearchResultKind | null) {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (kind) params.set("type", searchKindConfig[kind].param);
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

const EMPTY_KINDS: SearchResultKind[] = [];

export function SearchView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const kind = kindFromParam(searchParams.get("type"));

  const [input, setInput] = useState(urlQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Debounce typing into the URL, which is the source of truth for the search.
  useEffect(() => {
    if (input.trim() === urlQuery.trim()) return;
    const timer = setTimeout(() => {
      router.replace(buildSearchUrl(pathname, input, kind), { scroll: false });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [input, urlQuery, kind, pathname, router]);

  const runSearch = (term: string) => {
    setInput(term);
    router.replace(buildSearchUrl(pathname, term, kind), { scroll: false });
    inputRef.current?.focus();
  };

  const selectKind = (next: SearchResultKind | null) => {
    router.replace(buildSearchUrl(pathname, input, next), { scroll: false });
  };

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      const first = resultsRef.current?.querySelector<HTMLElement>(`[${RESULT_ATTR}]`);
      if (first) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  const query = urlQuery.trim();
  const hasQuery = query.length >= MIN_QUERY_LENGTH;

  return (
    <div className="flex flex-col gap-5">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(input);
        }}
      >
        <SearchInput
          ref={inputRef}
          value={input}
          onValueChange={setInput}
          onKeyDown={onInputKeyDown}
          placeholder="Search workspaces, sources, notes, lessons…"
          label="Search SmartLearn"
          autoFocus
          className="[&_input]:h-12 [&_input]:text-base"
        />
      </form>

      <KindFilters active={kind} onSelect={selectKind} />

      <div ref={resultsRef}>
        {hasQuery ? (
          <SearchResultsPanel query={query} kind={kind} onExitTop={() => inputRef.current?.focus()} />
        ) : (
          <SearchStart showHint={query.length > 0} onSelect={runSearch} />
        )}
      </div>
    </div>
  );
}

function KindFilters({
  active,
  onSelect,
}: {
  active: SearchResultKind | null;
  onSelect: (kind: SearchResultKind | null) => void;
}) {
  const chips: { kind: SearchResultKind | null; label: string }[] = [
    { kind: null, label: "All" },
    ...SEARCH_KINDS.map((k) => ({ kind: k.kind, label: k.label })),
  ];
  return (
    <div
      role="group"
      aria-label="Filter results by type"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
    >
      {chips.map((chip) => {
        const selected = chip.kind === active;
        const Icon = chip.kind ? searchKindConfig[chip.kind].icon : null;
        return (
          <button
            key={chip.label}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(chip.kind)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selected
                ? "border-primary bg-primary-soft text-primary-soft-foreground"
                : "border-border bg-surface text-fg-secondary hover:bg-surface-hover hover:text-fg",
            )}
          >
            {Icon && <Icon className="size-3.5" aria-hidden />}
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}

function SearchResultsPanel({
  query,
  kind,
  onExitTop,
}: {
  query: string;
  kind: SearchResultKind | null;
  onExitTop: () => void;
}) {
  const kinds = useMemo(() => (kind ? [kind] : EMPTY_KINDS), [kind]);
  const search = useSearch(query, kinds);
  const queryClient = useQueryClient();

  // Searching records a recent search on the server; refresh that list next time it's shown.
  const { dataUpdatedAt } = search;
  useEffect(() => {
    if (dataUpdatedAt) queryClient.invalidateQueries({ queryKey: queryKeys.search.recent });
  }, [dataUpdatedAt, queryClient]);

  if (search.isPending) return <SearchResultsSkeleton />;
  if (search.isError) {
    return (
      <ErrorState
        title="Search failed"
        description={search.error.message}
        onRetry={() => search.refetch()}
      />
    );
  }

  const results = search.data;
  const stale = search.isPlaceholderData;
  const filterLabel = kind ? searchKindConfig[kind].label.toLowerCase() : null;

  return (
    <div aria-busy={stale || undefined} className={cn("flex flex-col gap-4 transition-opacity", stale && "opacity-60")}>
      <p role="status" className="text-sm text-fg-muted">
        {stale ? "Searching…" : resultCountLabel(results.length, query)}
        {filterLabel && !stale ? ` in ${filterLabel}` : null}
      </p>
      {results.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={`No results for “${query}”`}
          description={
            filterLabel
              ? `Try searching all types, or check the spelling.`
              : "Check the spelling or try a broader term."
          }
        />
      ) : (
        <SearchResultGroups results={results} term={query} onExitTop={onExitTop} />
      )}
    </div>
  );
}

function TermList({ terms, icon: Icon, onSelect }: { terms: string[]; icon: typeof Clock; onSelect: (term: string) => void }) {
  return (
    <ul className="flex flex-col">
      {terms.map((term) => (
        <li key={term}>
          <button
            type="button"
            onClick={() => onSelect(term)}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-fg transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Icon className="size-4 shrink-0 text-fg-muted" aria-hidden />
            <span className="truncate">{term}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function SearchStart({ showHint, onSelect }: { showHint: boolean; onSelect: (term: string) => void }) {
  const recent = useRecentSearches();
  const clear = useClearRecentSearches();

  return (
    <div className="flex flex-col gap-6">
      {showHint && (
        <p role="status" className="text-sm text-fg-muted">
          Type at least {MIN_QUERY_LENGTH} characters to search.
        </p>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        <section aria-labelledby="recent-searches">
          <div className="mb-1 flex min-h-8 items-center justify-between px-3">
            <h2 id="recent-searches" className="text-xs font-semibold tracking-wide text-fg-muted uppercase">
              Recent searches
            </h2>
            {recent.data && recent.data.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="-mr-3 h-7 px-2 text-xs"
                onClick={() => clear.mutate()}
                loading={clear.isPending}
                aria-label="Clear recent searches"
              >
                Clear
              </Button>
            )}
          </div>
          {recent.isPending ? (
            <div role="status" aria-label="Loading recent searches" className="flex flex-col gap-2 px-3">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-6" />
              ))}
            </div>
          ) : recent.isError ? (
            <ErrorState compact description="Couldn't load recent searches." onRetry={() => recent.refetch()} />
          ) : recent.data.length === 0 ? (
            <p className="px-3 py-2 text-sm text-fg-muted">Your recent searches will appear here.</p>
          ) : (
            <TermList terms={recent.data} icon={Clock} onSelect={onSelect} />
          )}
        </section>
        <section aria-labelledby="suggested-searches">
          <h2
            id="suggested-searches"
            className="mb-1 flex min-h-8 items-center px-3 text-xs font-semibold tracking-wide text-fg-muted uppercase"
          >
            Try searching for
          </h2>
          <TermList terms={SUGGESTED_SEARCHES} icon={Lightbulb} onSelect={onSelect} />
        </section>
      </div>
    </div>
  );
}

export function SearchViewSkeleton() {
  return (
    <div role="status" aria-label="Loading search" className="flex flex-col gap-5">
      <Skeleton className="h-12 w-full" />
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-8 w-24 shrink-0 rounded-full" />
        ))}
      </div>
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
