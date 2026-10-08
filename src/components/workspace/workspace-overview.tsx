"use client";

import {
  ArrowRight,
  BookMarked,
  FileText,
  Layers,
  ListChecks,
  MessageSquare,
  Plus,
  Sparkles,
  StickyNote,
  Upload,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { GenerateDialog } from "@/components/ai/generate-dialog";
import { ListSkeleton } from "@/components/shared/page-skeleton";
import { QueryState } from "@/components/shared/query-state";
import { RelativeTime } from "@/components/shared/misc";
import { EmptyState } from "@/components/shared/states";
import { AddSourceDialog } from "@/components/sources/add-source-dialog";
import { SourceCard } from "@/components/sources/source-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGenerated } from "@/features/learning/queries";
import { useNotes } from "@/features/notes/queries";
import { useSources } from "@/features/sources/queries";
import { useWorkspaceStats } from "@/features/workspace/queries";
import { GENERATION_TYPE_LABELS } from "@/lib/constants/generation";

function StatTile({ icon: Icon, label, value, href }: { icon: LucideIcon; label: string; value: string; href: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3.5 transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex size-9 items-center justify-center rounded-md bg-surface-secondary text-fg-secondary">
        <Icon className="size-4.5" aria-hidden />
      </span>
      <span>
        <span className="block text-lg leading-tight font-semibold tabular-nums text-fg">{value}</span>
        <span className="block text-xs text-fg-muted">{label}</span>
      </span>
    </Link>
  );
}

function Stats({ workspaceId }: { workspaceId: string }) {
  const stats = useWorkspaceStats(workspaceId);
  const base = `/workspace/${workspaceId}`;
  if (stats.isPending) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-16.5" />
        ))}
      </div>
    );
  }
  if (stats.isError) return null;
  const s = stats.data;
  return (
    <section aria-label="Workspace stats" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatTile icon={FileText} label={`Sources · ${s.readySources} ready`} value={String(s.sources)} href={`${base}/sources`} />
      <StatTile icon={StickyNote} label="Notes" value={String(s.notes)} href={`${base}/notes`} />
      <StatTile
        icon={ListChecks}
        label={`Quizzes · avg ${s.averageQuizScore ?? "–"}%`}
        value={String(s.quizzes)}
        href={`${base}/quizzes`}
      />
      <StatTile icon={Layers} label="Flashcard decks" value={String(s.flashcardDecks)} href={`${base}/flashcards`} />
    </section>
  );
}

export function WorkspaceOverview({ workspaceId }: { workspaceId: string }) {
  const sources = useSources(workspaceId);
  const notes = useNotes(workspaceId);
  const generated = useGenerated(workspaceId);
  const [addOpen, setAddOpen] = useState(false);
  const [generateOpen, setGenerateOpen] = useState(false);
  const base = `/workspace/${workspaceId}`;
  const hasReady = sources.data?.some((s) => s.status === "READY");

  return (
    <div className="flex flex-col gap-8">
      {sources.data?.length === 0 ? (
        <EmptyState
          icon={Upload}
          title="Add your first source"
          description="Upload lecture slides, PDFs, articles or videos. Once processed, you can chat with them and generate summaries, quizzes and flashcards."
          action={
            <Button onClick={() => setAddOpen(true)}>
              <Plus aria-hidden /> Add source
            </Button>
          }
        />
      ) : (
        <section aria-labelledby="quick-start" className="rounded-lg border border-primary-200 bg-primary-soft/40 p-4 dark:border-primary-900 sm:p-5">
          <h2 id="quick-start" className="flex items-center gap-2 text-sm font-semibold text-fg">
            <Sparkles className="size-4 text-primary" aria-hidden /> Study with AI
          </h2>
          <p className="mt-1 text-sm text-fg-muted">Ask questions or turn your sources into study material in seconds.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild>
              <Link href={`${base}/chat`}>
                <MessageSquare aria-hidden /> Ask AI
              </Link>
            </Button>
            <Button variant="outline" onClick={() => setGenerateOpen(true)} disabled={!hasReady}>
              <Sparkles aria-hidden /> Generate
            </Button>
            <Button variant="outline" onClick={() => setAddOpen(true)}>
              <Plus aria-hidden /> Add source
            </Button>
          </div>
        </section>
      )}

      <Stats workspaceId={workspaceId} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Recent sources"
            action={
              <Button asChild variant="ghost" size="sm" className="-mr-2 text-fg-muted">
                <Link href={`${base}/sources`}>
                  View all <ArrowRight aria-hidden />
                </Link>
              </Button>
            }
          />
          <CardContent className="px-3 pb-3">
            <QueryState
              query={sources}
              loading={<ListSkeleton rows={4} className="h-12" />}
              isEmpty={(d) => d.length === 0}
              empty={<p className="px-2 py-6 text-center text-sm text-fg-muted">No sources yet.</p>}
            >
              {(data) => (
                <ul>
                  {data.slice(0, 5).map((s) => (
                    <li key={s.id}>
                      <SourceCard source={s} variant="row" />
                    </li>
                  ))}
                </ul>
              )}
            </QueryState>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Recent notes"
            action={
              <Button asChild variant="ghost" size="sm" className="-mr-2 text-fg-muted">
                <Link href={`${base}/notes`}>
                  View all <ArrowRight aria-hidden />
                </Link>
              </Button>
            }
          />
          <CardContent className="px-3 pb-3">
            <QueryState
              query={notes}
              loading={<ListSkeleton rows={4} className="h-12" />}
              isEmpty={(d) => d.length === 0}
              empty={<p className="px-2 py-6 text-center text-sm text-fg-muted">No notes yet. Save an AI answer or write your own.</p>}
            >
              {(data) => (
                <ul>
                  {data.slice(0, 5).map((n) => (
                    <li key={n.id}>
                      <Link
                        href={`${base}/notes?note=${n.id}`}
                        className="flex items-center gap-3 rounded-md px-2 py-2.5 hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <StickyNote className="size-4 shrink-0 text-fg-muted" aria-hidden />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-fg">{n.title}</span>
                        {n.generatedBy === "AI" && <Badge tone="primary">AI</Badge>}
                        <RelativeTime date={n.updatedAt} className="shrink-0 text-xs text-fg-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </QueryState>
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="generated">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="generated" className="text-base font-semibold text-fg">
            Generated study material
          </h2>
          <Button asChild variant="ghost" size="sm" className="-mr-2 text-fg-muted">
            <Link href={`${base}/summaries`}>
              View all <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
        <QueryState
          query={generated}
          loading={<ListSkeleton rows={2} className="h-20" />}
          isEmpty={(d) => d.length === 0}
          empty={
            <EmptyState
              compact
              icon={BookMarked}
              title="Nothing generated yet"
              description="Create a summary, study guide or quiz from your sources."
            />
          }
        >
          {(data) => (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.slice(0, 6).map((g) => (
                <li key={g.id}>
                  <Card interactive className="relative h-full p-4">
                    <Badge tone="primary">{GENERATION_TYPE_LABELS[g.type]}</Badge>
                    <Link
                      href={
                        g.quizId ? `${base}/quizzes/${g.quizId}` : g.deckId ? `${base}/flashcards/${g.deckId}` : `${base}/summaries?item=${g.id}`
                      }
                      className="mt-2 line-clamp-2 block text-sm font-semibold text-fg after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
                    >
                      {g.title}
                    </Link>
                    <p className="mt-1 text-xs text-fg-muted">
                      <RelativeTime date={g.createdAt} />
                    </p>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </QueryState>
      </section>

      <AddSourceDialog workspaceId={workspaceId} open={addOpen} onOpenChange={setAddOpen} />
      <GenerateDialog workspaceId={workspaceId} open={generateOpen} onOpenChange={setGenerateOpen} />
    </div>
  );
}
