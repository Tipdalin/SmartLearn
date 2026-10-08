import { env } from "@/config/env";
import { mockFlashcardApi } from "@/lib/mock/services/flashcard";
import type { FlashcardDeck, FlashcardDeckDetail, FlashcardStatus } from "@/types";
import { http } from "./http";

export interface FlashcardApi {
  /** Omit workspaceId to list decks across all workspaces. */
  getDecks(workspaceId?: string): Promise<FlashcardDeck[]>;
  getDeck(deckId: string): Promise<FlashcardDeckDetail>;
  setCardStatus(deckId: string, cardId: string, status: FlashcardStatus): Promise<void>;
  resetDeck(deckId: string): Promise<FlashcardDeckDetail>;
  deleteDeck(deckId: string): Promise<void>;
}

const httpFlashcardApi: FlashcardApi = {
  getDecks: (workspaceId) =>
    workspaceId
      ? http.get<FlashcardDeck[]>(`/workspaces/${workspaceId}/flashcard-decks`)
      : http.get<FlashcardDeck[]>("/flashcard-decks"),
  getDeck: (deckId) => http.get<FlashcardDeckDetail>(`/flashcard-decks/${deckId}`),
  setCardStatus: (deckId, cardId, status) =>
    http.put<void>(`/flashcard-decks/${deckId}/cards/${cardId}/status`, { status }),
  resetDeck: (deckId) => http.post<FlashcardDeckDetail>(`/flashcard-decks/${deckId}/reset`),
  deleteDeck: (deckId) => http.delete(`/flashcard-decks/${deckId}`),
};

export const flashcardApi: FlashcardApi = env.useMockApi ? mockFlashcardApi : httpFlashcardApi;
