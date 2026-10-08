import type { QuizApi } from "@/lib/api/quiz";
import { gradeAnswer } from "@/lib/utils/quiz";
import type { Quiz, QuizAttemptResult, QuizDetail } from "@/types";
import { getDb } from "../db";
import { clone, delay, notFound, nowIso } from "../utils";

function toQuiz(detail: QuizDetail): Quiz {
  return {
    id: detail.id,
    workspaceId: detail.workspaceId,
    title: detail.title,
    description: detail.description,
    questionCount: detail.questionCount,
    bestScore: detail.bestScore,
    lastAttemptAt: detail.lastAttemptAt,
    createdAt: detail.createdAt,
  };
}

export const mockQuizApi: QuizApi = {
  async getQuizzes(workspaceId) {
    await delay();
    return getDb()
      .quizzes.filter((q) => !workspaceId || q.workspaceId === workspaceId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((q) => clone(toQuiz(q)));
  },

  async getQuiz(quizId) {
    await delay(350);
    return clone(getDb().quizzes.find((q) => q.id === quizId) ?? notFound("Quiz"));
  },

  async submitAttempt(quizId, answers) {
    await delay(600);
    const db = getDb();
    const quiz = db.quizzes.find((q) => q.id === quizId) ?? notFound("Quiz");

    const results = quiz.questions.map((question) => {
      const answer = answers.find((a) => a.questionId === question.id)?.answer ?? "";
      return { questionId: question.id, answer, isCorrect: gradeAnswer(question, answer) };
    });
    const score = results.filter((r) => r.isCorrect).length;
    const percentage = Math.round((score / Math.max(1, quiz.questions.length)) * 100);
    const reviewTopics = [
      ...new Set(
        results
          .filter((r) => !r.isCorrect)
          .map((r) => quiz.questions.find((q) => q.id === r.questionId)!.topic),
      ),
    ];

    const submittedAt = nowIso();
    quiz.bestScore = Math.max(quiz.bestScore ?? 0, percentage);
    quiz.lastAttemptAt = submittedAt;

    const result: QuizAttemptResult = {
      quizId,
      score,
      total: quiz.questions.length,
      percentage,
      results,
      reviewTopics,
      submittedAt,
    };
    db.quizAttempts.push(result);
    return clone(result);
  },

  async deleteQuiz(quizId) {
    await delay(300);
    const db = getDb();
    db.quizzes = db.quizzes.filter((q) => q.id !== quizId);
  },
};
