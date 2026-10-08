"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { KeyboardEvent } from "react";
import { RelativeTime } from "@/components/shared/misc";
import { Skeleton } from "@/components/ui/skeleton";
import { pluralize } from "@/lib/utils/format";
import type { SearchResult } from "@/types";
import { SEARCH_KINDS, searchKindConfig } from "./search-config";

/** Attribute used to find result links for arrow-key navigation (set on each result link). */
export const RESULT_ATTR = "data-search-result";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Wraps every case-insensitive occurrence of `term` in a <mark>. */
export function Highlight({ text, term }: { text: string; term: string }) {
  const trimmed = term.trim();
  if (!trimmed) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escapeRegExp(trimmed)})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded-xs bg-primary-soft px-0.5 font-semibold text-primary-soft-foreground">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

function ResultItem({ result, term }: { result: SearchResult; term: string }) {
  const { icon: Icon } = searchKindConfig[result.kind];
  return (
    <li>
      <Link
        href={result.href}
        data-search-result=""
        className="group flex gap-3 rounded-md px-3 py-3 transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
          <Icon className="size-4" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-fg">
            <Highlight text={result.title} term={term} />
          </span>
          {result.snippet && (
            <span className="mt-0.5 line-clamp-2 block text-sm text-fg-secondary">
              <Highlight text={result.snippet} term={term} />
            </span>
          )}
          <span className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-fg-muted">
            {result.context && (
              <>
                <span className="truncate">{result.context}</span>
                <span aria-hidden>·</span>
              </>
            )}
            <span>
              Updated <RelativeTime date={result.updatedAt} />
            </span>
          </span>
        </span>
        <ChevronRight
          className="mt-2 size-4 shrink-0 text-fg-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          aria-hidden
        />
      </Link>
    </li>
  );
}

interface SearchResultGroupsProps {
  results: SearchResult[];
  term: string;
  /** Called when ArrowUp is pressed on the first result. */
  onExitTop?: () => void;
}

export function SearchResultGroups({ results, term, onExitTop }: SearchResultGroupsProps) {
  const groups = SEARCH_KINDS.map((config) => ({
    config,
    items: results.filter((r) => r.kind === config.kind),
  })).filter((g) => g.items.length > 0);

  // Arrow keys move between result links across groups.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const links = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(`[${RESULT_ATTR}]`));
    const index = links.indexOf(document.activeElement as HTMLElement);
    if (index < 0) return;
    event.preventDefault();
    if (event.key === "ArrowDown") links[Math.min(index + 1, links.length - 1)]?.focus();
    else if (index === 0) onExitTop?.();
    else links[index - 1]?.focus();
  };

  return (
    <div className="flex flex-col gap-6" onKeyDown={onKeyDown}>
      {groups.map(({ config, items }) => {
        const headingId = `search-group-${config.param}`;
        return (
          <section key={config.kind} aria-labelledby={headingId}>
            <h2 id={headingId} className="mb-1 flex items-center gap-2 px-3 text-xs font-semibold tracking-wide text-fg-muted uppercase">
              <config.icon className="size-3.5" aria-hidden />
              {config.label}
              <span className="font-normal normal-case">({items.length})</span>
            </h2>
            <ul className="flex flex-col">
              {items.map((result) => (
                <ResultItem key={`${result.kind}-${result.id}`} result={result} term={term} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export function SearchResultsSkeleton() {
  return (
    <div role="status" aria-label="Searching" className="flex flex-col gap-6">
      {Array.from({ length: 2 }, (_, g) => (
        <div key={g} className="flex flex-col gap-2">
          <Skeleton className="mx-3 h-3.5 w-28" />
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex gap-3 px-3 py-3">
              <Skeleton className="size-8 shrink-0" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function resultCountLabel(count: number, term: string) {
  return `${pluralize(count, "result")} for “${term}”`;
}
