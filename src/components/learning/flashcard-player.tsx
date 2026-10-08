"use client";

import { ArrowLeft, ArrowRight, Check, PartyPopper, RotateCcw, Shuffle, Undo2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ErrorState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { SegmentedList, SegmentedTrigger, Tabs } from "@/components/ui/tabs";
import { useDeck, useResetDeck, useSetCardStatus } from "@/features/learning/queries";
import { ApiError } from "@/lib/api/http";
import type { FlashcardDeckDetail, FlashcardStatus } from "@/types";
import { Flashcard } from "./flashcard";

type Mode = "all" | "review";

export function FlashcardPlayer({ workspaceId, deckId }: { workspaceId: string; deckId: string }) {
  const deck = useDeck(deckId);
  if (deck.isPending) {
    return (
      <div role="status" aria-label="Loading flashcards" className="mx-auto flex w-full max-w-2xl flex-col gap-4">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    );
  }
  if (deck.isError) {
    const notFound = deck.error instanceof ApiError && deck.error.status === 404;
    return (
      <ErrorState
        title={notFound ? "Deck not found" : "Something went wrong."}
        description={notFound ? "This deck may have been deleted." : "We couldn't load these flashcards. Try again."}
        onRetry={notFound ? undefined : () => deck.refetch()}
      />
    );
  }
  return <Session deck={deck.data} workspaceId={workspaceId} />;
}

function Session({ deck, workspaceId }: { deck: FlashcardDeckDetail; workspaceId: string }) {
  const setStatus = useSetCardStatus(deck.id);
  const reset = useResetDeck(deck.id);
  const [mode, setMode] = useState<Mode>("all");
  const [order, setOrder] = useState(() => deck.cards.map((c) => c.id));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Session card list is fixed when the mode/order changes so marking a card
  // doesn't remove it from under the user mid-review.
  const [sessionIds, setSessionIds] = useState(order);
  const cards = sessionIds.map((id) => deck.cards.find((c) => c.id === id)).filter((c) => c !== undefined);
  const card = cards[index];
  const finished = index >= cards.length;
  const known = deck.cards.filter((c) => c.status === "KNOWN").length;
  const review = deck.cards.filter((c) => c.status === "REVIEW").length;

  const restart = (nextMode: Mode, nextOrder = order) => {
    setMode(nextMode);
    setSessionIds(nextMode === "review" ? nextOrder.filter((id) => deck.cards.find((c) => c.id === id)?.status !== "KNOWN") : nextOrder);
    setIndex(0);
    setFlipped(false);
  };

  const go = (next: number) => {
    setIndex(Math.max(0, Math.min(cards.length, next)));
    setFlipped(false);
  };

  const mark = (status: FlashcardStatus) => {
    if (!card) return;
    setStatus.mutate({ cardId: card.id, status });
    go(index + 1);
  };

  // Keyboard: Space flips, ←/→ navigate, K = known, R = needs review.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, [role=dialog]")) return;
      if (finished) return;
      if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
      else if (e.key.toLowerCase() === "k") mark("KNOWN");
      else if (e.key.toLowerCase() === "r") mark("REVIEW");
      else if (e.key === " " && target.tagName !== "BUTTON") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Link
          href={`/workspace/${workspaceId}/flashcards`}
          className="inline-flex w-fit items-center gap-1 rounded-sm text-sm text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden /> Flashcards
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-base font-semibold text-fg">{deck.title}</h1>
          <div className="flex items-center gap-2">
            <Tabs value={mode} onValueChange={(v) => restart(v as Mode)}>
              <SegmentedList aria-label="Study mode">
                <SegmentedTrigger value="all">All cards</SegmentedTrigger>
                <SegmentedTrigger value="review">Not known</SegmentedTrigger>
              </SegmentedList>
            </Tabs>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Shuffle cards"
              onClick={() => {
                const shuffled = [...order].sort(() => Math.random() - 0.5);
                setOrder(shuffled);
                restart(mode, shuffled);
              }}
            >
              <Shuffle aria-hidden />
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Progress value={cards.length ? (Math.min(index, cards.length) / cards.length) * 100 : 0} label="Session progress" />
          <span className="shrink-0 text-sm font-medium tabular-nums text-fg-secondary" aria-live="polite">
            {Math.min(index + 1, cards.length)} / {cards.length}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge tone="success">
            <Check aria-hidden /> {known} known
          </Badge>
          <Badge tone="warning">
            <Undo2 aria-hidden /> {review} need review
          </Badge>
          <Badge tone="neutral">{deck.cards.length - known - review} new</Badge>
        </div>
      </div>

      {cards.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-8 text-center">
          <PartyPopper className="size-8 text-primary" aria-hidden />
          <p className="text-sm font-medium text-fg">You know every card in this deck.</p>
          <Button variant="outline" onClick={() => restart("all")}>
            Study all cards
          </Button>
        </Card>
      ) : finished ? (
        <Card className="flex flex-col items-center gap-3 p-8 text-center">
          <PartyPopper className="size-8 text-primary" aria-hidden />
          <h2 className="text-lg font-semibold text-fg">Session complete</h2>
          <p className="text-sm text-fg-muted">
            {known} of {deck.cards.length} cards known · {review} to review
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {review > 0 && <Button onClick={() => restart("review")}>Review {review} cards</Button>}
            <Button variant="outline" onClick={() => restart(mode)}>
              <RotateCcw aria-hidden /> Study again
            </Button>
            <Button variant="ghost" onClick={() => reset.mutate(undefined, { onSuccess: () => restart("all") })} loading={reset.isPending}>
              Reset progress
            </Button>
          </div>
        </Card>
      ) : (
        card && (
          <>
            <Flashcard card={card} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" size="lg" onClick={() => mark("REVIEW")} className="border-warning/40 hover:bg-warning-soft">
                <Undo2 aria-hidden /> Need review
                <kbd className="ml-1 hidden rounded-sm border border-border px-1 text-xs text-fg-muted sm:inline">R</kbd>
              </Button>
              <Button variant="outline" size="lg" onClick={() => mark("KNOWN")} className="border-success/40 hover:bg-success-soft">
                <Check aria-hidden /> Known
                <kbd className="ml-1 hidden rounded-sm border border-border px-1 text-xs text-fg-muted sm:inline">K</kbd>
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <Button variant="ghost" onClick={() => go(index - 1)} disabled={index === 0}>
                <ArrowLeft aria-hidden /> Previous
              </Button>
              <p className="hidden text-xs text-fg-muted sm:block">Space flip · ← → navigate</p>
              <Button variant="ghost" onClick={() => go(index + 1)}>
                Next <ArrowRight aria-hidden />
              </Button>
            </div>
          </>
        )
      )}
    </div>
  );
}
