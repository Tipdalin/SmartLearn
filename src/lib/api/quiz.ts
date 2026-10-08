import { env } from "@/config/env";
import { mockQuizApi } from "@/lib/mock/services/quiz";
import type { Quiz, QuizAnswer, QuizAttemptResult, QuizDetail } from "@/types";
import { http } from "./http";

export interface QuizApi {
  /** Omit workspaceId to list quizzes across all workspaces. */
  getQuizzes(workspaceId?: string): Promise<Quiz[]>;
  getQuiz(quizId: string): Promise<QuizDetail>;
  submitAttempt(quizId: string, answers: QuizAnswer[]): Promise<QuizAttemptResult>;
  deleteQuiz(quizId: string): Promise<void>;
}

const httpQuizApi: QuizApi = {
  getQuizzes: (workspaceId) =>
    workspaceId ? http.get<Quiz[]>(`/workspaces/${workspaceId}/quizzes`) : http.get<Quiz[]>("/quizzes"),
  getQuiz: (quizId) => http.get<QuizDetail>(`/quizzes/${quizId}`),
  submitAttempt: (quizId, answers) => http.post<QuizAttemptResult>(`/quizzes/${quizId}/attempts`, { answers }),
  deleteQuiz: (quizId) => http.delete(`/quizzes/${quizId}`),
};

export const quizApi: QuizApi = env.useMockApi ? mockQuizApi : httpQuizApi;
