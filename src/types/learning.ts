import type { Citation } from "./chat";
import type { ID, ISODateString } from "./common";

/* ---------- AI generation ---------- */

export type GenerationType =
  | "SUMMARY"
  | "DETAILED_SUMMARY"
  | "KEY_CONCEPTS"
  | "DEFINITIONS"
  | "LEARNING_OBJECTIVES"
  | "NOTES"
  | "QUIZ"
  | "FLASHCARDS"
  | "STUDY_GUIDE";

export interface GenerateRequest {
  workspaceId: ID;
  sourceIds: ID[];
  type: GenerationType;
  instructions?: string;
  /** Used by QUIZ / FLASHCARDS. */
  itemCount?: number;
}

export interface GeneratedContent {
  id: ID;
  workspaceId: ID;
  type: GenerationType;
  title: string;
  /** Markdown body for text generations. */
  content: string;
  sourceIds: ID[];
  /** Populated when type is QUIZ. */
  quizId?: ID;
  /** Populated when type is FLASHCARDS. */
  deckId?: ID;
  createdAt: ISODateString;
}

export interface SaveGeneratedContentRequest {
  title: string;
  content: string;
}

/* ---------- Quiz ---------- */

export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "SHORT_ANSWER";

export interface QuizOption {
  id: ID;
  text: string;
}

export interface QuizQuestion {
  id: ID;
  type: QuestionType;
  prompt: string;
  options: QuizOption[];
  /** Option id for MC / TF; accepted answer text for SHORT_ANSWER. */
  correctAnswer: string;
  /** Extra accepted keywords for SHORT_ANSWER grading. */
  acceptedKeywords?: string[];
  explanation: string;
  topic: string;
  citation?: Citation;
}

export interface Quiz {
  id: ID;
  workspaceId: ID;
  title: string;
  description: string;
  questionCount: number;
  bestScore: number | null;
  lastAttemptAt: ISODateString | null;
  createdAt: ISODateString;
}

export interface QuizDetail extends Quiz {
  questions: QuizQuestion[];
}

export interface QuizAnswer {
  questionId: ID;
  answer: string;
}

export interface QuizQuestionResult {
  questionId: ID;
  answer: string;
  isCorrect: boolean;
}

export interface QuizAttemptResult {
  quizId: ID;
  score: number;
  total: number;
  percentage: number;
  results: QuizQuestionResult[];
  reviewTopics: string[];
  submittedAt: ISODateString;
}

/* ---------- Flashcards ---------- */

export type FlashcardStatus = "NEW" | "KNOWN" | "REVIEW";

export interface Flashcard {
  id: ID;
  front: string;
  back: string;
  status: FlashcardStatus;
  citation?: Citation;
}

export interface FlashcardDeck {
  id: ID;
  workspaceId: ID;
  title: string;
  description: string;
  cardCount: number;
  knownCount: number;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface FlashcardDeckDetail extends FlashcardDeck {
  cards: Flashcard[];
}
