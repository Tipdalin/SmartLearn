"use client";

import { ArrowLeft, Hash, Lightbulb, MessageSquare, RotateCcw, Sparkles, Tag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { GenerateDialog } from "@/components/ai/generate-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState } from "@/components/shared/states";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDeleteSource, useRetrySource, useSource } from "@/features/sources/queries";
import { ApiError } from "@/lib/api/http";
import { SOURCE_TYPE_LABELS } from "@/lib/constants/sources";
import { cn } from "@/lib/utils/cn";
import { formatBytes, formatDate, formatDuration } from "@/lib/utils/format";
import type { SourceDetail } from "@/types";
import { SourcePreview } from "./source-preview";
import { SourceStatusBadge } from "./source-status-badge";
import { SourceTypeIcon } from "./source-type-icon";

function Metadata({ source }: { source: SourceDetail }) {
  const rows: [string, string | undefined][] = [
    ["Type", SOURCE_TYPE_LABELS[source.type]],
    ["File", source.fileName],
    ["Size", source.sizeBytes ? formatBytes(source.sizeBytes) : undefined],
    [source.type === "PPTX" ? "Slides" : "Pages", source.pageCount ? String(source.pageCount) : undefined],
    ["Duration", source.durationSeconds ? formatDuration(source.durationSeconds) : undefined],
    ["Words", source.wordCount ? source.wordCount.toLocaleString("en-US") : undefined],
    ["Language", source.language],
    ["Added", formatDate(source.createdAt)],
    ["Updated", formatDate(source.updatedAt)],
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
      {rows
        .filter((row): row is [string, string] => Boolean(row[1]))
        .map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-fg-muted">{label}</dt>
            <dd className="truncate text-fg" title={value}>
              {value}
            </dd>
          </div>
        ))}
    </dl>
  );
}

function ChipList({ items, icon: Icon }: { items: string[]; icon: typeof Tag }) {
  if (items.length === 0) return <p className="text-sm text-fg-muted">None extracted.</p>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li key={item}>
          <Badge tone="neutral" className="py-1">
            <Icon aria-hidden /> {item}
          </Badge>
        </li>
      ))}
    </ul>
  );
}

export function SourceDetailView({ workspaceId, sourceId }: { workspaceId: string; sourceId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const highlighted = searchParams.get("section");
  const { data: source, isPending, isError, error, refetch } = useSource(sourceId);
  const retry = useRetrySource();
  const remove = useDeleteSource();
  const [tab, setTab] = useState(highlighted ? "content" : "overview");
  const [generateOpen, setGenerateOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Citation deep links: scroll to the referenced passage once content renders.
  useEffect(() => {
    if (!highlighted || !source) return;
    const el = document.getElementById(highlighted);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    el?.focus({ preventScroll: true });
  }, [highlighted, source, tab]);

  if (isPending) return <SourceDetailSkeleton />;
  if (isError) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <ErrorState
        title={notFound ? "Source not found" : "Something went wrong."}
        description={notFound ? "This source may have been deleted." : "We couldn't load this source. Try again."}
        onRetry={notFound ? undefined : () => refetch()}
      />
    );
  }

  const ready = source.status === "READY";
  const busy = source.status === "UPLOADING" || source.status === "PROCESSING";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Link
          href={`/workspace/${workspaceId}/sources`}
          className="inline-flex w-fit items-center gap-1 rounded-sm text-sm text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden /> Sources
        </Link>
        <div className="flex flex-col gap-4 md:flex-row md:items-start">
          <SourceTypeIcon type={source.type} size="lg" />
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-semibold tracking-tight text-fg text-balance">{source.title}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <SourceStatusBadge status={source.status} progress={busy ? source.progress : undefined} />
              {source.tags.map((t) => (
                <Badge key={t} tone="outline">
                  #{t}
                </Badge>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild disabled={!ready} aria-disabled={!ready}>
              <Link href={`/workspace/${workspaceId}/chat?source=${source.id}`}>
                <MessageSquare aria-hidden /> Ask AI
              </Link>
            </Button>
            <Button variant="outline" onClick={() => setGenerateOpen(true)} disabled={!ready}>
              <Sparkles aria-hidden /> Generate
            </Button>
            <Button variant="outline" size="icon" onClick={() => setConfirmDelete(true)} aria-label="Delete source">
              <Trash2 aria-hidden />
            </Button>
          </div>
        </div>
      </div>

      {busy && (
        <Alert tone="info" title={source.status === "UPLOADING" ? "Uploading…" : "Processing your source"}>
          <p>We&apos;re extracting text, topics and key concepts. This page updates automatically.</p>
          <Progress value={source.progress ?? 0} className="mt-2 h-1.5" label="Processing progress" />
        </Alert>
      )}
      {source.status === "FAILED" && (
        <Alert
          tone="danger"
          title="Processing failed"
          action={
            <Button variant="outline" size="sm" onClick={() => retry.mutate(source)} loading={retry.isPending}>
              <RotateCcw aria-hidden /> Retry
            </Button>
          }
        >
          {source.errorMessage}
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Tabs value={tab} onValueChange={setTab} className="min-w-0">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="content">Extracted content</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="flex flex-col gap-5">
            <Card>
              <CardHeader title={<span className="inline-flex items-center gap-2"><Sparkles className="size-4 text-primary" aria-hidden /> AI summary</span>} />
              <CardContent>
                <p className="text-sm leading-relaxed text-fg-secondary">
                  {source.summary || (ready ? "No summary available." : "The summary will appear once processing finishes.")}
                </p>
              </CardContent>
            </Card>
            <div className="grid gap-5 sm:grid-cols-2">
              <Card>
                <CardHeader title="Topics" as="h3" />
                <CardContent>
                  <ChipList items={source.topics} icon={Hash} />
                </CardContent>
              </Card>
              <Card>
                <CardHeader title="Keywords" as="h3" />
                <CardContent>
                  <ChipList items={source.keywords} icon={Tag} />
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader title="Key concepts" as="h3" />
              <CardContent>
                {source.concepts.length === 0 ? (
                  <p className="text-sm text-fg-muted">None extracted.</p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {source.concepts.map((c) => (
                      <li key={c} className="flex gap-2 text-sm text-fg-secondary">
                        <Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden /> {c}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader title="Definitions" as="h3" />
              <CardContent>
                {source.definitions.length === 0 ? (
                  <p className="text-sm text-fg-muted">None extracted.</p>
                ) : (
                  <dl className="divide-y divide-border">
                    {source.definitions.map((d) => (
                      <div key={d.term} className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[180px_1fr] sm:gap-4">
                        <dt className="text-sm font-medium text-fg">{d.term}</dt>
                        <dd className="text-sm text-fg-secondary">{d.definition}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content">
            {source.sections.length === 0 ? (
              <p className="py-10 text-center text-sm text-fg-muted">
                {ready ? "No text could be extracted." : "Extracted content will appear once processing finishes."}
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {highlighted && (
                  <div className="flex items-center justify-between gap-2 rounded-md bg-primary-soft px-3 py-2 text-sm text-primary-soft-foreground">
                    Showing the passage cited by the AI tutor.
                    <Button variant="ghost" size="sm" onClick={() => router.replace(`/workspace/${workspaceId}/sources/${sourceId}`, { scroll: false })}>
                      Clear
                    </Button>
                  </div>
                )}
                {source.sections.map((section) => (
                  <section
                    key={section.id}
                    id={section.id}
                    tabIndex={-1}
                    aria-labelledby={`${section.id}-heading`}
                    className={cn(
                      "scroll-mt-24 rounded-lg border p-4 transition-colors focus:outline-none",
                      highlighted === section.id ? "border-primary bg-primary-soft/40 ring-2 ring-ring/30" : "border-border bg-surface",
                    )}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <h3 id={`${section.id}-heading`} className="text-sm font-semibold text-fg">
                        {section.heading}
                      </h3>
                      <Badge tone="neutral">{section.locator}</Badge>
                    </div>
                    <p className="text-sm leading-relaxed text-fg-secondary">{section.content}</p>
                  </section>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="preview">
            <SourcePreview source={source} />
          </TabsContent>
        </Tabs>

        <aside className="flex flex-col gap-5 lg:pt-12">
          <Card>
            <CardHeader title="Details" as="h3" />
            <CardContent>
              <Metadata source={source} />
              {source.url && (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 block truncate text-sm font-medium text-primary hover:underline"
                >
                  {source.url}
                </a>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>

      <GenerateDialog workspaceId={workspaceId} open={generateOpen} onOpenChange={setGenerateOpen} defaultSourceIds={[source.id]} />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete source?"
        description={`“${source.title}” will be removed from this workspace.`}
        confirmLabel="Delete source"
        destructive
        loading={remove.isPending}
        onConfirm={() =>
          remove.mutate(source, { onSuccess: () => router.push(`/workspace/${workspaceId}/sources`) })
        }
      />
    </div>
  );
}

export function SourceDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading source" className="flex flex-col gap-6">
      <Skeleton className="h-4 w-20" />
      <div className="flex gap-4">
        <Skeleton className="size-12" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-5 w-32" />
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Skeleton className="h-80" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}
