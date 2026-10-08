"use client";

import { RotateCw } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { Flashcard as FlashcardType } from "@/types";

interface FlashcardProps {
  card: FlashcardType;
  flipped: boolean;
  onFlip: () => void;
}

/** 3D flip card. Click, Enter or Space flips it; reduced-motion users get an instant swap. */
export function Flashcard({ card, flipped, onFlip }: FlashcardProps) {
  return (
    <button
      type="button"
      onClick={onFlip}
      aria-label={flipped ? `Answer: ${card.back}. Activate to show the question.` : `Question: ${card.front}. Activate to reveal the answer.`}
      className="group perspective-1000 block h-72 w-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background sm:h-80"
    >
      <span
        className={cn(
          "preserve-3d relative block size-full transition-transform duration-500 ease-out",
          flipped && "rotate-y-180",
        )}
      >
        <span className="backface-hidden absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-surface p-8 text-center shadow-sm">
          <span className="text-xs font-medium tracking-wide text-fg-muted uppercase">Front</span>
          <span className="text-2xl font-semibold text-fg text-balance">{card.front}</span>
          <span className="mt-2 inline-flex items-center gap-1.5 text-xs text-fg-muted">
            <RotateCw className="size-3.5" aria-hidden /> Tap or press Space to flip
          </span>
        </span>
        <span className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl border border-primary-200 bg-primary-soft p-8 text-center shadow-sm dark:border-primary-900">
          <span className="text-xs font-medium tracking-wide text-primary-soft-foreground uppercase">Back</span>
          <span className="text-lg text-fg text-balance">{card.back}</span>
          {card.citation && (
            <span className="text-xs text-fg-muted">
              {card.citation.sourceTitle} · {card.citation.locator}
            </span>
          )}
        </span>
      </span>
    </button>
  );
}
