"use client";

import { CircleCheck, CircleX } from "lucide-react";
import { CitationPreview } from "@/components/ai/citation";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";
import type { QuizQuestion } from "@/types";

const typeLabels = {
  MULTIPLE_CHOICE: "Multiple choice",
  TRUE_FALSE: "True / False",
  SHORT_ANSWER: "Short answer",
} as const;

interface QuizCardProps {
  question: QuizQuestion;
  number: number;
  total: number;
  answer: string;
  onAnswer: (answer: string) => void;
  /** Once checked, the card shows correctness, the explanation and the citation. */
  checked: boolean;
  isCorrect?: boolean;
}

export function QuizCard({ question, number, total, answer, onAnswer, checked, isCorrect }: QuizCardProps) {
  const groupId = `q-${question.id}`;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-medium text-fg-muted">
          Question {number} of {total} · {typeLabels[question.type]} · {question.topic}
        </p>
        <h2 id={`${groupId}-prompt`} className="mt-2 text-lg font-semibold text-fg text-balance">
          {question.prompt}
        </h2>
      </div>

      {question.type === "SHORT_ANSWER" ? (
        <div className="flex flex-col gap-2">
          <label htmlFor={`${groupId}-input`} className="text-sm font-medium text-fg">
            Your answer
          </label>
          <Input
            id={`${groupId}-input`}
            value={answer}
            onChange={(e) => onAnswer(e.target.value)}
            disabled={checked}
            placeholder="Type a short answer"
            aria-invalid={checked && !isCorrect ? true : undefined}
          />
          {checked && (
            <p className="text-sm text-fg-secondary">
              Expected answer: <strong className="font-semibold text-fg">{question.correctAnswer}</strong>
            </p>
          )}
        </div>
      ) : (
        <div role="radiogroup" aria-labelledby={`${groupId}-prompt`} className="flex flex-col gap-2">
          {question.options.map((option, i) => {
            const selected = answer === option.id;
            const correct = checked && option.id === question.correctAnswer;
            const wrong = checked && selected && !correct;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={checked}
                onClick={() => onAnswer(option.id)}
                className={cn(
                  "flex items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
                  !checked && (selected ? "border-primary bg-primary-soft/60" : "border-border hover:bg-surface-hover"),
                  correct && "border-success bg-success-soft",
                  wrong && "border-danger bg-danger-soft",
                  checked && !correct && !wrong && "border-border opacity-70",
                )}
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                    selected && !checked ? "border-primary bg-primary text-primary-foreground" : "border-border-strong text-fg-muted",
                  )}
                  aria-hidden
                >
                  {question.type === "TRUE_FALSE" ? (i === 0 ? "T" : "F") : String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1 text-fg">{option.text}</span>
                {correct && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-success-foreground">
                    <CircleCheck className="size-4" aria-hidden /> Correct answer
                  </span>
                )}
                {wrong && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-danger-foreground">
                    <CircleX className="size-4" aria-hidden /> Your answer
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {checked && (
        <div
          role="status"
          className={cn(
            "flex flex-col gap-3 rounded-lg border p-4",
            isCorrect ? "border-success/30 bg-success-soft/60" : "border-danger/30 bg-danger-soft/60",
          )}
        >
          <p className={cn("flex items-center gap-2 text-sm font-semibold", isCorrect ? "text-success-foreground" : "text-danger-foreground")}>
            {isCorrect ? <CircleCheck className="size-4" aria-hidden /> : <CircleX className="size-4" aria-hidden />}
            {isCorrect ? "Correct!" : "Not quite."}
          </p>
          <p className="text-sm text-fg-secondary">{question.explanation}</p>
          {question.citation && (
            <div className="rounded-md border border-border bg-surface p-3">
              <CitationPreview citation={question.citation} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
