import { GENERATION_TYPE_LABELS } from "@/lib/constants/generation";
import type { GenerationApi } from "@/lib/api/generation";
import type {
  Citation,
  Flashcard,
  FlashcardDeckDetail,
  GeneratedContent,
  GenerationType,
  QuizDetail,
  QuizQuestion,
  SourceDetail,
} from "@/types";
import { getDb } from "../db";
import { clone, createId, delay, notFound, nowIso } from "../utils";

function citationFor(source: SourceDetail, index = 1): Citation | undefined {
  const section = source.sections[0];
  if (!section) return undefined;
  return {
    index,
    sourceId: source.id,
    sourceTitle: source.title,
    sourceType: source.type,
    workspaceId: source.workspaceId,
    sectionId: section.id,
    locator: section.locator,
    excerpt: section.content.slice(0, 140),
  };
}

function shuffle<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

function buildMarkdown(type: GenerationType, sources: SourceDetail[], instructions?: string) {
  const titles = sources.map((s) => s.title).join(", ");
  const allConcepts = sources.flatMap((s) => s.concepts);
  const allDefinitions = sources.flatMap((s) => s.definitions);
  const allTopics = [...new Set(sources.flatMap((s) => s.topics))];
  const note = instructions ? `\n\n> Tailored to your instructions: _${instructions}_` : "";

  switch (type) {
    case "SUMMARY":
      return `## Summary\n${sources.map((s) => s.summary).join("\n\n")}${note}`;
    case "DETAILED_SUMMARY":
      return `# Detailed Summary\n_Based on: ${titles}_${note}\n\n${sources
        .map(
          (s) =>
            `## ${s.title}\n${s.summary}\n\n${s.sections.map((sec) => `### ${sec.heading} (${sec.locator})\n${sec.content}`).join("\n\n")}`,
        )
        .join("\n\n")}`;
    case "KEY_CONCEPTS":
      return `## Key Concepts${note}\n${allConcepts.map((c) => `- **${c}**`).join("\n")}\n\n### Topics covered\n${allTopics.map((t) => `- ${t}`).join("\n")}`;
    case "DEFINITIONS":
      return `## Definitions${note}\n${allDefinitions.map((d) => `**${d.term}**\n: ${d.definition}`).join("\n\n")}`;
    case "LEARNING_OBJECTIVES":
      return `## Learning Objectives\nBy the end of this material you should be able to:${note}\n\n${[
        ...allTopics.map((t) => `Explain the core ideas of ${t.toLowerCase()}`),
        ...allDefinitions.slice(0, 3).map((d) => `Define and apply **${d.term}**`),
      ]
        .map((o, i) => `${i + 1}. ${o}`)
        .join("\n")}`;
    case "NOTES":
      return `# Notes — ${allTopics[0] ?? "Study notes"}${note}\n\n${sources
        .map(
          (s) =>
            `## ${s.title}\n${s.sections.map((sec) => `- **${sec.heading}:** ${sec.content.split(". ")[0]}.`).join("\n")}`,
        )
        .join("\n\n")}\n\n## Remember\n${allDefinitions
        .slice(0, 4)
        .map((d) => `- ${d.term}: ${d.definition}`)
        .join("\n")}`;
    case "STUDY_GUIDE":
      return `# Study Guide${note}\n\n## Overview\n${sources.map((s) => s.summary).join(" ")}\n\n## Learning objectives\n${allTopics
        .map((t) => `- Understand ${t.toLowerCase()}`)
        .join("\n")}\n\n## Key terms\n${allDefinitions
        .map((d) => `- **${d.term}** — ${d.definition}`)
        .join("\n")}\n\n## Self-check questions\n${allConcepts
        .slice(0, 4)
        .map((c) => `- Can you explain: ${c.toLowerCase()}?`)
        .join("\n")}\n\n## Review checklist\n${sources.map((s) => `- [ ] Re-read ${s.title}`).join("\n")}`;
    default:
      return "";
  }
}

function buildQuiz(workspaceId: string, sources: SourceDetail[], count: number): QuizDetail {
  const definitions = sources.flatMap((s) => s.definitions.map((d) => ({ ...d, source: s })));
  const questions: QuizQuestion[] = [];

  definitions.slice(0, count).forEach((def, i) => {
    const distractors = shuffle(definitions.filter((d) => d.term !== def.term)).slice(0, 3);
    if (i % 3 === 2 || distractors.length < 2) {
      questions.push({
        id: createId("q"),
        type: "TRUE_FALSE",
        prompt: `True or false: “${def.term}” means ${def.definition.charAt(0).toLowerCase()}${def.definition.slice(1)}`,
        options: [
          { id: "true", text: "True" },
          { id: "false", text: "False" },
        ],
        correctAnswer: "true",
        explanation: `${def.term}: ${def.definition}`,
        topic: def.source.topics[0] ?? def.source.title,
        citation: citationFor(def.source),
      });
      return;
    }
    const options = shuffle([
      { id: "correct", text: def.definition },
      ...distractors.map((d, j) => ({ id: `d${j}`, text: d.definition })),
    ]).map((o, j) => ({ id: String.fromCharCode(97 + j), text: o.text, isCorrect: o.id === "correct" }));
    questions.push({
      id: createId("q"),
      type: "MULTIPLE_CHOICE",
      prompt: `Which statement best describes “${def.term}”?`,
      options: options.map(({ id, text }) => ({ id, text })),
      correctAnswer: options.find((o) => o.isCorrect)!.id,
      explanation: `${def.term}: ${def.definition}`,
      topic: def.source.topics[0] ?? def.source.title,
      citation: citationFor(def.source),
    });
  });

  const now = nowIso();
  return {
    id: createId("quiz"),
    workspaceId,
    title: `Quiz — ${sources[0]?.topics[0] ?? "Practice"}`,
    description: `Generated from ${sources.map((s) => s.title).join(", ")}.`,
    questionCount: questions.length,
    bestScore: null,
    lastAttemptAt: null,
    createdAt: now,
    questions,
  };
}

function buildDeck(workspaceId: string, sources: SourceDetail[], count: number): FlashcardDeckDetail {
  const cards: Flashcard[] = sources
    .flatMap((s) => s.definitions.map((d) => ({ d, s })))
    .slice(0, count)
    .map(({ d, s }) => ({
      id: createId("card"),
      front: d.term,
      back: d.definition,
      status: "NEW",
      citation: citationFor(s),
    }));
  const now = nowIso();
  return {
    id: createId("deck"),
    workspaceId,
    title: `Flashcards — ${sources[0]?.topics[0] ?? "Key terms"}`,
    description: `Generated from ${sources.map((s) => s.title).join(", ")}.`,
    cardCount: cards.length,
    knownCount: 0,
    createdAt: now,
    updatedAt: now,
    cards,
  };
}

export const mockGenerationApi: GenerationApi = {
  async getGenerated(workspaceId) {
    await delay();
    return clone(
      getDb()
        .generated.filter((g) => g.workspaceId === workspaceId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    );
  },

  async getGeneratedItem(id) {
    await delay(300);
    return clone(getDb().generated.find((g) => g.id === id) ?? notFound("Generated content"));
  },

  async generate({ workspaceId, sourceIds, type, instructions, itemCount = 8 }) {
    await delay(1800);
    const db = getDb();
    const sources = db.sources.filter((s) => sourceIds.includes(s.id) && s.status === "READY");
    if (sources.length === 0) notFound("Ready sources");

    const label = GENERATION_TYPE_LABELS[type];
    const item: GeneratedContent = {
      id: createId("gen"),
      workspaceId,
      type,
      title: `${label} — ${sources.length === 1 ? sources[0]!.title : `${sources.length} sources`}`,
      content: "",
      sourceIds,
      createdAt: nowIso(),
    };

    if (type === "QUIZ") {
      const quiz = buildQuiz(workspaceId, sources, itemCount);
      db.quizzes.unshift(quiz);
      item.quizId = quiz.id;
      item.title = quiz.title;
      item.content = `Generated a ${quiz.questionCount}-question quiz.\n\n${quiz.questions.map((q, i) => `${i + 1}. ${q.prompt}`).join("\n")}`;
    } else if (type === "FLASHCARDS") {
      const deck = buildDeck(workspaceId, sources, itemCount);
      db.decks.unshift(deck);
      item.deckId = deck.id;
      item.title = deck.title;
      item.content = `Generated ${deck.cardCount} flashcards.\n\n${deck.cards.map((c) => `- **${c.front}** — ${c.back}`).join("\n")}`;
    } else {
      item.content = buildMarkdown(type, sources, instructions);
    }

    db.generated.unshift(item);
    return clone(item);
  },

  async updateGenerated(id, data) {
    await delay(300);
    const item = getDb().generated.find((g) => g.id === id) ?? notFound("Generated content");
    Object.assign(item, data);
    return clone(item);
  },

  async deleteGenerated(id) {
    await delay(300);
    const db = getDb();
    db.generated = db.generated.filter((g) => g.id !== id);
  },
};
