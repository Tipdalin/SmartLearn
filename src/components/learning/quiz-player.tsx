"use client";

import { ArrowLeft, ArrowRight, CircleCheck, CircleX, RotateCcw, Trophy } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ErrorState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuiz, useSubmitQuiz } from "@/features/learning/queries";
import { ApiError } from "@/lib/api/http";
import { cn } from "@/lib/utils/cn";
import { gradeAnswer } from "@/lib/utils/quiz";
import type { QuizAttemptResult, QuizDetail } from "@/types";
import { QuizCard } from "./quiz-card";

export function QuizPlayer({ workspaceId, quizId }: { workspaceId: string; quizId: string }) {
  const quiz = useQuiz(quizId);
  const [attempt, setAttempt] = useState(0);

  if (quiz.isPending) return <QuizSkeleton />;
  if (quiz.isError) {
    const notFound = quiz.error instanceof ApiError && quiz.error.status === 404;
    return (
      <ErrorState
        title={notFound ? "Quiz not found" : "Something went wrong."}
        description={notFound ? "This quiz may have been deleted." : "We couldn't load this quiz. Try again."}
        onRetry={notFound ? undefined : () => quiz.refetch()}
      />
    );
  }
  if (quiz.data.questions.length === 0) {
    return <ErrorState title="This quiz has no questions" description="Generate a new quiz from your sources." />;
  }
  // Remounting on retry resets all attempt state.
  return <QuizRun key={attempt} quiz={quiz.data} workspaceId={workspaceId} onRetry={() => setAttempt((a) => a + 1)} />;
}

function QuizRun({ quiz, workspaceId, onRetry }: { quiz: QuizDetail; workspaceId: string; onRetry: () => void }) {
  const submit = useSubmitQuiz(quiz.id);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<QuizAttemptResult | null>(null);

  const total = quiz.questions.length;
  const question = quiz.questions[index]!;
  const answer = answers[question.id] ?? "";
  const isChecked = Boolean(checked[question.id]);
  const checkedCount = Object.keys(checked).length;
  const correctSoFar = quiz.questions.filter((q) => checked[q.id] && gradeAnswer(q, answers[q.id] ?? "")).length;
  const isLast = index === total - 1;

  if (result) return <QuizResults quiz={quiz} result={result} answers={answers} workspaceId={workspaceId} onRetry={onRetry} />;

  const finish = () =>
    submit.mutate(
      quiz.questions.map((q) => ({ questionId: q.id, answer: answers[q.id] ?? "" })),
      { onSuccess: setResult },
    );

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Link
          href={`/workspace/${workspaceId}/quizzes`}
          className="inline-flex w-fit items-center gap-1 rounded-sm text-sm text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden /> Quizzes
        </Link>
        <div className="flex items-center justify-between gap-3">
          <h1 className="truncate text-base font-semibold text-fg">{quiz.title}</h1>
          <span className="shrink-0 text-sm text-fg-muted tabular-nums">
            Score {correctSoFar}/{checkedCount}
          </span>
        </div>
        <Progress value={(checkedCount / total) * 100} label={`${checkedCount} of ${total} questions answered`} />
        <ol className="flex flex-wrap gap-1.5" aria-label="Questions">
          {quiz.questions.map((q, i) => {
            const done = checked[q.id];
            const ok = done && gradeAnswer(q, answers[q.id] ?? "");
            return (
              <li key={q.id}>
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-current={i === index ? "step" : undefined}
                  aria-label={`Question ${i + 1}${done ? (ok ? ", correct" : ", incorrect") : ""}`}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-md border text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    i === index && "ring-2 ring-primary",
                    done && ok && "border-success bg-success-soft text-success-foreground",
                    done && !ok && "border-danger bg-danger-soft text-danger-foreground",
                    !done && "border-border text-fg-secondary hover:bg-surface-hover",
                  )}
                >
                  {i + 1}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <Card className="p-5 sm:p-6">
        <QuizCard
          question={question}
          number={index + 1}
          total={total}
          answer={answer}
          onAnswer={(value) => setAnswers((a) => ({ ...a, [question.id]: value }))}
          checked={isChecked}
          isCorrect={isChecked ? gradeAnswer(question, answer) : undefined}
        />
      </Card>

      <div className="flex items-center justify-between gap-2">
        <Button variant="outline" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          <ArrowLeft aria-hidden /> Previous
        </Button>
        {!isChecked ? (
          <Button onClick={() => setChecked((c) => ({ ...c, [question.id]: true }))} disabled={!answer.trim()}>
            Submit answer
          </Button>
        ) : isLast || checkedCount === total ? (
          <Button onClick={finish} loading={submit.isPending} disabled={checkedCount < total}>
            {checkedCount < total ? `Answer all questions (${checkedCount}/${total})` : "Finish quiz"}
          </Button>
        ) : (
          <Button onClick={() => setIndex(index + 1)}>
            Next <ArrowRight aria-hidden />
          </Button>
        )}
      </div>
    </div>
  );
}

function QuizResults({
  quiz,
  result,
  answers,
  workspaceId,
  onRetry,
}: {
  quiz: QuizDetail;
  result: QuizAttemptResult;
  answers: Record<string, string>;
  workspaceId: string;
  onRetry: () => void;
}) {
  const tone = result.percentage >= 80 ? "success" : result.percentage >= 50 ? "warning" : "danger";
  const message =
    result.percentage >= 80 ? "Excellent work!" : result.percentage >= 50 ? "Good effort — a bit more review will help." : "Keep going — review the topics below.";

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <Card className="flex flex-col items-center gap-3 p-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary-soft text-primary">
          <Trophy className="size-7" aria-hidden />
        </span>
        <h1 className="text-lg font-semibold text-fg">{quiz.title}</h1>
        <p className="text-4xl font-semibold tabular-nums text-fg">{result.percentage}%</p>
        <Badge tone={tone}>{message}</Badge>
        <div className="mt-2 flex gap-6 text-sm">
          <span className="inline-flex items-center gap-1.5 text-success-foreground">
            <CircleCheck className="size-4" aria-hidden /> {result.score} correct
          </span>
          <span className="inline-flex items-center gap-1.5 text-danger-foreground">
            <CircleX className="size-4" aria-hidden /> {result.total - result.score} incorrect
          </span>
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Button onClick={onRetry}>
            <RotateCcw aria-hidden /> Retry quiz
          </Button>
          <Button asChild variant="outline">
            <Link href={`/workspace/${workspaceId}/quizzes`}>Back to quizzes</Link>
          </Button>
        </div>
      </Card>

      {result.reviewTopics.length > 0 && (
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-fg">Recommended review topics</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {result.reviewTopics.map((topic) => (
              <li key={topic}>
                <Link
                  href={`/workspace/${workspaceId}/chat?q=${encodeURIComponent(`Explain ${topic} so I can understand my mistakes`)}`}
                  className="inline-flex rounded-full border border-border px-3 py-1.5 text-sm text-fg-secondary hover:border-primary-300 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {topic} — ask AI
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <section aria-labelledby="review">
        <h2 id="review" className="mb-3 text-sm font-semibold text-fg">
          Answer review
        </h2>
        <ol className="flex flex-col gap-3">
          {quiz.questions.map((q, i) => {
            const r = result.results.find((x) => x.questionId === q.id);
            const given = answers[q.id] ?? "";
            const givenText = q.type === "SHORT_ANSWER" ? given : q.options.find((o) => o.id === given)?.text;
            const correctText = q.type === "SHORT_ANSWER" ? q.correctAnswer : q.options.find((o) => o.id === q.correctAnswer)?.text;
            return (
              <li key={q.id}>
                <Card className="flex flex-col gap-2 p-4">
                  <p className="flex items-start gap-2 text-sm font-medium text-fg">
                    {r?.isCorrect ? (
                      <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-label="Correct" />
                    ) : (
                      <CircleX className="mt-0.5 size-4 shrink-0 text-danger" aria-label="Incorrect" />
                    )}
                    {i + 1}. {q.prompt}
                  </p>
                  <p className="pl-6 text-sm text-fg-secondary">
                    Your answer: <span className="font-medium">{givenText || "—"}</span>
                    {!r?.isCorrect && (
                      <>
                        {" · "}Correct: <span className="font-medium text-success-foreground">{correctText}</span>
                      </>
                    )}
                  </p>
                  <p className="pl-6 text-sm text-fg-muted">{q.explanation}</p>
                </Card>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

function QuizSkeleton() {
  return (
    <div role="status" aria-label="Loading quiz" className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-2 w-full" />
      <Skeleton className="h-80 w-full" />
    </div>
  );
}
