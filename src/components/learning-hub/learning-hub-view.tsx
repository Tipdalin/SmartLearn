"use client";

import { Layers, ListChecks, Target, Trophy, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { RelativeTime } from "@/components/shared/misc";
import { ListSkeleton } from "@/components/shared/page-skeleton";
import { QueryState } from "@/components/shared/query-state";
import { EmptyState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WorkspaceDot } from "@/components/workspace/workspace-color";
import { useDecks, useQuizzes } from "@/features/learning/queries";
import { useWorkspaces } from "@/features/workspace/queries";
import { cn } from "@/lib/utils/cn";
import { pluralize } from "@/lib/utils/format";
import type { FlashcardDeck, Quiz, Workspace } from "@/types";

/* ---------- Helpers ---------- */

function useWorkspaceLookup() {
  const { data } = useWorkspaces();
  return useMemo(() => new Map((data ?? []).map((w) => [w.id, w])), [data]);
}

function scoreTone(score: number) {
  if (score >= 80) return "success" as const;
  if (score >= 50) return "warning" as const;
  return "danger" as const;
}

function WorkspaceLabel({ workspace }: { workspace?: Workspace }) {
  if (!workspace) return <span className="text-fg-muted">Unknown workspace</span>;
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <WorkspaceDot color={workspace.color} />
      <span className="truncate">{workspace.name}</span>
    </span>
  );
}

const rowLinkClass =
  "text-sm font-semibold text-fg after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset";

function EmptyCta({ icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return (
    <EmptyState
      icon={icon}
      title={title}
      description={description}
      action={
        <Button asChild size="sm">
          <Link href="/workspace">Go to workspaces</Link>
        </Button>
      }
    />
  );
}

/* ---------- Stats ---------- */

function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-secondary text-fg-secondary">
        <Icon className="size-4.5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-lg leading-tight font-semibold tabular-nums text-fg">{value}</p>
        <p className="text-xs text-fg-muted">{label}</p>
      </div>
    </div>
  );
}

function LearningStats({ quizzes, decks }: { quizzes?: Quiz[]; decks?: FlashcardDeck[] }) {
  if (!quizzes || !decks) {
    return (
      <div role="status" aria-label="Loading stats" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-16.5" />
        ))}
      </div>
    );
  }

  const attempted = quizzes.filter((q): q is Quiz & { bestScore: number } => q.bestScore !== null);
  const averageBest = attempted.length
    ? Math.round(attempted.reduce((sum, q) => sum + q.bestScore, 0) / attempted.length)
    : null;
  const known = decks.reduce((sum, d) => sum + d.knownCount, 0);
  const total = decks.reduce((sum, d) => sum + d.cardCount, 0);

  return (
    <section aria-label="Study summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat icon={ListChecks} label="Quizzes" value={String(quizzes.length)} />
      <Stat icon={Trophy} label="Average best score" value={averageBest === null ? "–" : `${averageBest}%`} />
      <Stat icon={Layers} label="Flashcard decks" value={String(decks.length)} />
      <Stat icon={Target} label="Cards known" value={`${known} / ${total}`} />
    </section>
  );
}

/* ---------- Lists ---------- */

function QuizList({ quizzes }: { quizzes: Quiz[] }) {
  const workspaces = useWorkspaceLookup();
  return (
    <Card className="overflow-hidden">
      <ul className="divide-y divide-border">
        {quizzes.map((quiz) => (
          <li key={quiz.id} className="relative flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-surface-hover sm:flex-row sm:items-center sm:gap-4">
            <div className="min-w-0 flex-1">
              <Link href={`/workspace/${quiz.workspaceId}/quizzes/${quiz.id}`} className={rowLinkClass}>
                {quiz.title}
              </Link>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-fg-muted">
                <WorkspaceLabel workspace={workspaces.get(quiz.workspaceId)} />
                <span aria-hidden>·</span>
                <span>{pluralize(quiz.questionCount, "question")}</span>
                <span aria-hidden>·</span>
                <span>
                  {quiz.lastAttemptAt ? (
                    <>
                      Last attempt <RelativeTime date={quiz.lastAttemptAt} />
                    </>
                  ) : (
                    "Never attempted"
                  )}
                </span>
              </p>
            </div>
            {quiz.bestScore === null ? (
              <Badge tone="neutral" className="self-start sm:self-auto">
                Not attempted
              </Badge>
            ) : (
              <Badge tone={scoreTone(quiz.bestScore)} className="self-start sm:self-auto">
                <Trophy aria-hidden />
                Best {quiz.bestScore}%
              </Badge>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}

function DeckList({ decks }: { decks: FlashcardDeck[] }) {
  const workspaces = useWorkspaceLookup();
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {decks.map((deck) => {
        const percent = deck.cardCount ? Math.round((deck.knownCount / deck.cardCount) * 100) : 0;
        return (
          <Card key={deck.id} interactive className="relative flex flex-col gap-3 p-4">
            <div className="min-w-0">
              <Link href={`/workspace/${deck.workspaceId}/flashcards/${deck.id}`} className={cn(rowLinkClass, "line-clamp-2 after:rounded-lg")}>
                {deck.title}
              </Link>
              <p className="mt-1 text-xs text-fg-muted">
                <WorkspaceLabel workspace={workspaces.get(deck.workspaceId)} />
              </p>
            </div>
            <div className="mt-auto flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-fg-muted">{pluralize(deck.cardCount, "card")}</span>
                <span className="font-medium tabular-nums text-fg-secondary">
                  {deck.knownCount} / {deck.cardCount} known
                </span>
              </div>
              <Progress
                value={percent}
                tone={percent === 100 ? "success" : "primary"}
                className="h-1.5"
                label={`${deck.title}: ${deck.knownCount} of ${deck.cardCount} cards known`}
              />
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/* ---------- View ---------- */

export function LearningHubView() {
  const quizzes = useQuizzes();
  const decks = useDecks();

  return (
    <div className="flex flex-col gap-8">
      {!quizzes.isError && !decks.isError && <LearningStats quizzes={quizzes.data} decks={decks.data} />}

      <Tabs defaultValue="quizzes">
        <TabsList aria-label="Study material">
          <TabsTrigger value="quizzes">
            <ListChecks aria-hidden />
            Quizzes
            {quizzes.data && <Badge tone="neutral">{quizzes.data.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="decks">
            <Layers aria-hidden />
            Flashcard decks
            {decks.data && <Badge tone="neutral">{decks.data.length}</Badge>}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="quizzes">
          <QueryState
            query={quizzes}
            loading={<ListSkeleton rows={4} className="h-18" />}
            errorTitle="Couldn't load quizzes"
            isEmpty={(d) => d.length === 0}
            empty={
              <EmptyCta
                icon={ListChecks}
                title="No quizzes yet"
                description="Open a workspace and generate a quiz from your sources to test yourself."
              />
            }
          >
            {(data) => <QuizList quizzes={data} />}
          </QueryState>
        </TabsContent>
        <TabsContent value="decks">
          <QueryState
            query={decks}
            loading={<ListSkeleton rows={4} className="h-28" />}
            errorTitle="Couldn't load flashcard decks"
            isEmpty={(d) => d.length === 0}
            empty={
              <EmptyCta
                icon={Layers}
                title="No flashcard decks yet"
                description="Open a workspace and generate flashcards from your sources to start reviewing."
              />
            }
          >
            {(data) => <DeckList decks={data} />}
          </QueryState>
        </TabsContent>
      </Tabs>
    </div>
  );
}
