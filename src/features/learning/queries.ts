"use client";

import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useQuery } from "../use-query";
import { toast } from "sonner";
import { flashcardApi } from "@/lib/api/flashcard";
import { generationApi } from "@/lib/api/generation";
import { quizApi } from "@/lib/api/quiz";
import type {
  FlashcardDeckDetail,
  FlashcardStatus,
  GenerateRequest,
  GeneratedContent,
  QuizAnswer,
  SaveGeneratedContentRequest,
} from "@/types";
import { queryKeys } from "../query-keys";
import { toastError } from "../shared";

/* ---------- Generated content ---------- */

export const generatedQuery = (workspaceId: string) =>
  queryOptions({
    queryKey: queryKeys.generated.list(workspaceId),
    queryFn: () => generationApi.getGenerated(workspaceId),
  });

export function useGenerated(workspaceId: string) {
  return useQuery(generatedQuery(workspaceId));
}

export function useGenerate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: GenerateRequest) => generationApi.generate(data),
    onSuccess: (item) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.generated.list(item.workspaceId) });
      if (item.quizId) queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.all });
      if (item.deckId) queryClient.invalidateQueries({ queryKey: queryKeys.decks.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.stats(item.workspaceId) });
    },
    onError: (error) => toastError(error, "Generation failed. Please try again."),
  });
}

export function useUpdateGenerated(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: SaveGeneratedContentRequest }) =>
      generationApi.updateGenerated(id, data),
    onSuccess: (item) => {
      queryClient.setQueryData<GeneratedContent[]>(queryKeys.generated.list(workspaceId), (list) =>
        list?.map((g) => (g.id === item.id ? item : g)),
      );
      toast.success("Changes saved");
    },
    onError: (error) => toastError(error),
  });
}

export function useDeleteGenerated(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => generationApi.deleteGenerated(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.generated.list(workspaceId) });
      toast.success("Deleted");
    },
    onError: (error) => toastError(error),
  });
}

/* ---------- Quizzes ---------- */

export const quizzesQuery = (workspaceId?: string) =>
  queryOptions({
    queryKey: queryKeys.quizzes.list(workspaceId),
    queryFn: () => quizApi.getQuizzes(workspaceId),
  });

export const quizQuery = (quizId: string) =>
  queryOptions({
    queryKey: queryKeys.quizzes.detail(quizId),
    queryFn: () => quizApi.getQuiz(quizId),
  });

export function useQuizzes(workspaceId?: string) {
  return useQuery(quizzesQuery(workspaceId));
}

export function useQuiz(quizId: string) {
  return useQuery(quizQuery(quizId));
}

export function useSubmitQuiz(quizId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (answers: QuizAnswer[]) => quizApi.submitAttempt(quizId, answers),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.list() });
      queryClient.invalidateQueries({ queryKey: [...queryKeys.quizzes.all, "list"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
    onError: (error) => toastError(error),
  });
}

export function useDeleteQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (quizId: string) => quizApi.deleteQuiz(quizId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.all });
      toast.success("Quiz deleted");
    },
    onError: (error) => toastError(error),
  });
}

/* ---------- Flashcards ---------- */

export const decksQuery = (workspaceId?: string) =>
  queryOptions({
    queryKey: queryKeys.decks.list(workspaceId),
    queryFn: () => flashcardApi.getDecks(workspaceId),
  });

export const deckQuery = (deckId: string) =>
  queryOptions({
    queryKey: queryKeys.decks.detail(deckId),
    queryFn: () => flashcardApi.getDeck(deckId),
  });

export function useDecks(workspaceId?: string) {
  return useQuery(decksQuery(workspaceId));
}

export function useDeck(deckId: string) {
  return useQuery(deckQuery(deckId));
}

export function useSetCardStatus(deckId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ cardId, status }: { cardId: string; status: FlashcardStatus }) =>
      flashcardApi.setCardStatus(deckId, cardId, status),
    onMutate: ({ cardId, status }) => {
      queryClient.setQueryData<FlashcardDeckDetail>(queryKeys.decks.detail(deckId), (deck) => {
        if (!deck) return deck;
        const cards = deck.cards.map((c) => (c.id === cardId ? { ...c, status } : c));
        return { ...deck, cards, knownCount: cards.filter((c) => c.status === "KNOWN").length };
      });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: [...queryKeys.decks.all, "list"] }),
    onError: (error) => toastError(error),
  });
}

export function useResetDeck(deckId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => flashcardApi.resetDeck(deckId),
    onSuccess: (deck) => {
      queryClient.setQueryData(queryKeys.decks.detail(deckId), deck);
      queryClient.invalidateQueries({ queryKey: [...queryKeys.decks.all, "list"] });
    },
    onError: (error) => toastError(error),
  });
}

export function useDeleteDeck() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (deckId: string) => flashcardApi.deleteDeck(deckId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.decks.all });
      toast.success("Deck deleted");
    },
    onError: (error) => toastError(error),
  });
}
