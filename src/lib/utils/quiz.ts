import type { QuizQuestion } from "@/types";

/**
 * Grades one answer. The backend is the source of truth for attempts; the UI
 * uses this for instant per-question feedback.
 */
export function gradeAnswer(question: QuizQuestion, answer: string) {
  if (question.type !== "SHORT_ANSWER") return answer === question.correctAnswer;
  const normalized = answer.trim().toLowerCase();
  if (!normalized) return false;
  const accepted = [question.correctAnswer, ...(question.acceptedKeywords ?? [])].map((a) => a.toLowerCase());
  return accepted.some((a) => normalized.includes(a) || a.includes(normalized));
}
