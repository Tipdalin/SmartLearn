"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { SourceTypeIcon } from "@/components/sources/source-type-icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Citation as CitationType } from "@/types";

export function citationHref(citation: CitationType) {
  const section = citation.sectionId ? `?section=${citation.sectionId}` : "";
  return `/workspace/${citation.workspaceId}/sources/${citation.sourceId}${section}`;
}

/** Inline `[n]` marker. Opens a popover with the cited passage and a deep link to the source. */
export function Citation({ citation }: { citation: CitationType }) {
  return (
    <Popover>
      <PopoverTrigger
        className="mx-0.5 inline-flex h-4.5 min-w-4.5 -translate-y-px items-center justify-center rounded-sm bg-primary-soft px-1 align-middle text-[11px] font-semibold text-primary-soft-foreground transition-colors hover:bg-primary-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-primary-900/50"
        aria-label={`Citation ${citation.index}: ${citation.sourceTitle}, ${citation.locator}`}
      >
        {citation.index}
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <CitationPreview citation={citation} />
      </PopoverContent>
    </Popover>
  );
}

export function CitationPreview({ citation }: { citation: CitationType }) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-start gap-2.5">
        <SourceTypeIcon type={citation.sourceType} size="sm" />
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-medium text-fg">{citation.sourceTitle}</p>
          <p className="text-xs text-fg-muted">{citation.locator}</p>
        </div>
      </div>
      <blockquote className="border-l-2 border-primary-300 pl-2.5 text-sm text-fg-secondary">“{citation.excerpt}”</blockquote>
      <Link
        href={citationHref(citation)}
        className="inline-flex items-center gap-1 self-start rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Open in source <ArrowUpRight className="size-3.5" aria-hidden />
      </Link>
    </div>
  );
}

/** Numbered list of sources referenced by an answer. */
export function CitationList({ citations }: { citations: CitationType[] }) {
  if (citations.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs font-medium text-fg-muted">Sources</p>
      <ul className="flex flex-wrap gap-1.5">
        {citations.map((c) => (
          <li key={c.index}>
            <Link
              href={citationHref(c)}
              className="inline-flex max-w-72 items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-1 text-xs text-fg-secondary transition-colors hover:border-primary-300 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex size-4 shrink-0 items-center justify-center rounded-sm bg-primary-soft text-[10px] font-semibold text-primary-soft-foreground">
                {c.index}
              </span>
              <span className="truncate">{c.sourceTitle}</span>
              <span className="shrink-0 text-fg-muted">{c.locator}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
