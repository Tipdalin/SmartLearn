import type { FlashcardApi } from "@/lib/api/flashcard";
import type { FlashcardDeck, FlashcardDeckDetail } from "@/types";
import { getDb } from "../db";
import { clone, delay, notFound, nowIso } from "../utils";

function find(deckId: string) {
  return getDb().decks.find((d) => d.id === deckId) ?? notFound("Flashcard deck");
}

function toDeck(detail: FlashcardDeckDetail): FlashcardDeck {
  return {
    id: detail.id,
    workspaceId: detail.workspaceId,
    title: detail.title,
    description: detail.description,
    cardCount: detail.cardCount,
    knownCount: detail.knownCount,
    createdAt: detail.createdAt,
    updatedAt: detail.updatedAt,
  };
}

export const mockFlashcardApi: FlashcardApi = {
  async getDecks(workspaceId) {
    await delay();
    return getDb()
      .decks.filter((d) => !workspaceId || d.workspaceId === workspaceId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((d) => clone(toDeck(d)));
  },

  async getDeck(deckId) {
    await delay(350);
    return clone(find(deckId));
  },

  async setCardStatus(deckId, cardId, status) {
    await delay(120);
    const deck = find(deckId);
    const card = deck.cards.find((c) => c.id === cardId) ?? notFound("Flashcard");
    card.status = status;
    deck.knownCount = deck.cards.filter((c) => c.status === "KNOWN").length;
    deck.updatedAt = nowIso();
  },

  async resetDeck(deckId) {
    await delay(300);
    const deck = find(deckId);
    deck.cards.forEach((c) => (c.status = "NEW"));
    deck.knownCount = 0;
    deck.updatedAt = nowIso();
    return clone(deck);
  },

  async deleteDeck(deckId) {
    await delay(300);
    const db = getDb();
    db.decks = db.decks.filter((d) => d.id !== deckId);
  },
};
