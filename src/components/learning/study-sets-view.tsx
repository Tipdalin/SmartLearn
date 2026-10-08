"use client";

import { Ellipsis, Layers, ListChecks, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { GenerateDialog } from "@/components/ai/generate-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { RelativeTime } from "@/components/shared/misc";
import { CardGridSkeleton } from "@/components/shared/page-skeleton";
import { QueryState } from "@/components/shared/query-state";
import { EmptyState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/primitives";
import { useDecks, useDeleteDeck, useDeleteQuiz, useQuizzes } from "@/features/learning/queries";
import { pluralize } from "@/lib/utils/format";

function scoreTone(score: number) {
  return score >= 80 ? "success" : score >= 50 ? "warning" : "danger";
}

function CardMenu({ label, onDelete }: { label: string; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="relative z-10" aria-label={`Actions for ${label}`}>
          <Ellipsis aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem destructive onSelect={onDelete}>
          <Trash2 aria-hidden /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function QuizzesView({ workspaceId }: { workspaceId: string }) {
  const quizzes = useQuizzes(workspaceId);
  const remove = useDeleteQuiz();
  const [generateOpen, setGenerateOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-fg">Quizzes</h2>
          <p className="text-sm text-fg-muted">Test yourself with questions generated from your sources.</p>
        </div>
        <Button onClick={() => setGenerateOpen(true)}>
          <Sparkles aria-hidden /> Generate quiz
        </Button>
      </div>
      <QueryState
        query={quizzes}
        loading={<CardGridSkeleton count={3} className="h-40" />}
        isEmpty={(d) => d.length === 0}
        empty={
          <EmptyState
            icon={ListChecks}
            title="No quizzes yet."
            description="Generate a quiz with multiple-choice, true/false and short-answer questions."
            action={
              <Button onClick={() => setGenerateOpen(true)}>
                <Sparkles aria-hidden /> Generate your first quiz
              </Button>
            }
          />
        }
      >
        {(data) => (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.map((q) => (
              <li key={q.id} className="flex [&>*]:flex-1">
                <Card interactive className="relative flex flex-col gap-3 p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
                      <ListChecks className="size-5" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/workspace/${workspaceId}/quizzes/${q.id}`}
                        className="line-clamp-2 text-sm font-semibold text-fg after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
                      >
                        {q.title}
                      </Link>
                      <p className="mt-0.5 line-clamp-2 text-xs text-fg-muted">{q.description}</p>
                    </div>
                    <CardMenu label={q.title} onDelete={() => setPendingDelete(q)} />
                  </div>
                  <div className="mt-auto flex flex-wrap items-center gap-2 text-xs text-fg-muted">
                    <span>{pluralize(q.questionCount, "question")}</span>
                    {q.bestScore !== null ? (
                      <Badge tone={scoreTone(q.bestScore)}>Best {q.bestScore}%</Badge>
                    ) : (
                      <Badge tone="neutral">Not attempted</Badge>
                    )}
                    {q.lastAttemptAt && (
                      <span>
                        · <RelativeTime date={q.lastAttemptAt} />
                      </span>
                    )}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
      <GenerateDialog workspaceId={workspaceId} open={generateOpen} onOpenChange={setGenerateOpen} types={["QUIZ"]} defaultType="QUIZ" />
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(o) => !o && setPendingDelete(null)}
        title="Delete quiz?"
        description={`“${pendingDelete?.title}” and its attempt history will be deleted.`}
        confirmLabel="Delete quiz"
        destructive
        loading={remove.isPending}
        onConfirm={() => pendingDelete && remove.mutate(pendingDelete.id, { onSuccess: () => setPendingDelete(null) })}
      />
    </div>
  );
}

export function DecksView({ workspaceId }: { workspaceId: string }) {
  const decks = useDecks(workspaceId);
  const remove = useDeleteDeck();
  const [generateOpen, setGenerateOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-fg">Flashcards</h2>
          <p className="text-sm text-fg-muted">Practise active recall and track what you know.</p>
        </div>
        <Button onClick={() => setGenerateOpen(true)}>
          <Sparkles aria-hidden /> Generate flashcards
        </Button>
      </div>
      <QueryState
        query={decks}
        loading={<CardGridSkeleton count={3} className="h-40" />}
        isEmpty={(d) => d.length === 0}
        empty={
          <EmptyState
            icon={Layers}
            title="No flashcard decks yet."
            description="Generate cards from the key terms and definitions in your sources."
            action={
              <Button onClick={() => setGenerateOpen(true)}>
                <Sparkles aria-hidden /> Generate your first deck
              </Button>
            }
          />
        }
      >
        {(data) => (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.map((d) => {
              const pct = Math.round((d.knownCount / Math.max(1, d.cardCount)) * 100);
              return (
                <li key={d.id} className="flex [&>*]:flex-1">
                  <Card interactive className="relative flex flex-col gap-3 p-4">
                    <div className="flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
                        <Layers className="size-5" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/workspace/${workspaceId}/flashcards/${d.id}`}
                          className="line-clamp-2 text-sm font-semibold text-fg after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
                        >
                          {d.title}
                        </Link>
                        <p className="mt-0.5 line-clamp-2 text-xs text-fg-muted">{d.description}</p>
                      </div>
                      <CardMenu label={d.title} onDelete={() => setPendingDelete(d)} />
                    </div>
                    <div className="mt-auto flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs text-fg-muted">
                        <span>
                          {d.knownCount} / {d.cardCount} known
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <Progress value={pct} tone="success" className="h-1.5" label={`${d.title} progress`} />
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </QueryState>
      <GenerateDialog
        workspaceId={workspaceId}
        open={generateOpen}
        onOpenChange={setGenerateOpen}
        types={["FLASHCARDS"]}
        defaultType="FLASHCARDS"
      />
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(o) => !o && setPendingDelete(null)}
        title="Delete deck?"
        description={`“${pendingDelete?.title}” and your progress will be deleted.`}
        confirmLabel="Delete deck"
        destructive
        loading={remove.isPending}
        onConfirm={() => pendingDelete && remove.mutate(pendingDelete.id, { onSuccess: () => setPendingDelete(null) })}
      />
    </div>
  );
}
