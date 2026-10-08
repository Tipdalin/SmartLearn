import type { GenerationType } from "@/types";

export const GENERATION_TYPE_LABELS: Record<GenerationType, string> = {
  SUMMARY: "Summary",
  DETAILED_SUMMARY: "Detailed Summary",
  KEY_CONCEPTS: "Key Concepts",
  DEFINITIONS: "Definitions",
  LEARNING_OBJECTIVES: "Learning Objectives",
  NOTES: "Notes",
  QUIZ: "Quiz",
  FLASHCARDS: "Flashcards",
  STUDY_GUIDE: "Study Guide",
};

export const GENERATION_TYPE_DESCRIPTIONS: Record<GenerationType, string> = {
  SUMMARY: "A short overview of the main ideas",
  DETAILED_SUMMARY: "Section-by-section breakdown",
  KEY_CONCEPTS: "The ideas you must understand",
  DEFINITIONS: "Glossary of important terms",
  LEARNING_OBJECTIVES: "What you should be able to do",
  NOTES: "Structured study notes",
  QUIZ: "Interactive practice questions",
  FLASHCARDS: "Cards for active recall",
  STUDY_GUIDE: "Objectives, terms and self-checks",
};

export const GENERATION_TYPES = Object.keys(GENERATION_TYPE_LABELS) as GenerationType[];

/** Types whose output is a text document (shown under Summaries). */
export const TEXT_GENERATION_TYPES: GenerationType[] = GENERATION_TYPES.filter(
  (t) => t !== "QUIZ" && t !== "FLASHCARDS",
);
