import type { Citation, ConversationDetail } from "@/types";
import { ago } from "../utils";

const lrCitations: Citation[] = [
  {
    index: 1,
    sourceId: "src_ml_lecture1",
    sourceTitle: "Lecture 1 — Linear Regression & Gradient Descent",
    sourceType: "PDF",
    workspaceId: "ws_ml",
    sectionId: "sec_ml1_3",
    locator: "p. 12",
    excerpt: "If α is too small, convergence is slow; if it is too large, J(θ) may oscillate or diverge.",
  },
  {
    index: 2,
    sourceId: "src_ml_lecture1",
    sourceTitle: "Lecture 1 — Linear Regression & Gradient Descent",
    sourceType: "PDF",
    workspaceId: "ws_ml",
    sectionId: "sec_ml1_4",
    locator: "p. 21",
    excerpt: "Computing the inverse costs roughly O(n³) in the number of features.",
  },
];

const bcnfCitations: Citation[] = [
  {
    index: 1,
    sourceId: "src_db_normalization",
    sourceTitle: "Normalization: 1NF to BCNF",
    sourceType: "PDF",
    workspaceId: "ws_db",
    sectionId: "sec_db1_3",
    locator: "p. 15",
    excerpt: "BCNF is stricter than 3NF: every determinant must be a superkey.",
  },
];

export function seedConversations(): ConversationDetail[] {
  return [
    {
      id: "conv_gd",
      title: "Gradient descent vs normal equation",
      workspaceId: "ws_ml",
      workspaceName: "Machine Learning",
      lastMessagePreview: "Use gradient descent when you have many features…",
      messageCount: 2,
      createdAt: ago({ hours: 3 }),
      updatedAt: ago({ hours: 3 }),
      messages: [
        {
          id: "msg_gd_1",
          conversationId: "conv_gd",
          role: "user",
          content: "When should I use gradient descent instead of the normal equation?",
          citations: [],
          followUps: [],
          feedback: null,
          createdAt: ago({ hours: 3, minutes: 2 }),
        },
        {
          id: "msg_gd_2",
          conversationId: "conv_gd",
          role: "assistant",
          content:
            "Use **gradient descent when you have many features** and the **normal equation when the feature count is small**.\n\n| | Gradient descent | Normal equation |\n|---|---|---|\n| Needs a learning rate | Yes [1] | No |\n| Iterative | Yes | No |\n| Cost with *n* features | Scales well | ~O(n³) to invert XᵀX [2] |\n\nIn practice, once *n* passes roughly 10,000 features, inverting the matrix gets too slow, so gradient descent (or its stochastic variant) is the usual choice.",
          citations: lrCitations,
          followUps: [
            "How do I choose a good learning rate?",
            "What is stochastic gradient descent?",
            "Why does feature scaling help?",
          ],
          feedback: "like",
          createdAt: ago({ hours: 3 }),
        },
      ],
    },
    {
      id: "conv_bcnf",
      title: "Is every BCNF relation in 3NF?",
      workspaceId: "ws_db",
      workspaceName: "Database Systems",
      lastMessagePreview: "Yes — BCNF is strictly stronger than 3NF…",
      messageCount: 2,
      createdAt: ago({ days: 1 }),
      updatedAt: ago({ days: 1 }),
      messages: [
        {
          id: "msg_bcnf_1",
          conversationId: "conv_bcnf",
          role: "user",
          content: "Is every BCNF relation also in 3NF?",
          citations: [],
          followUps: [],
          feedback: null,
          createdAt: ago({ days: 1, minutes: 1 }),
        },
        {
          id: "msg_bcnf_2",
          conversationId: "conv_bcnf",
          role: "assistant",
          content:
            "Yes. BCNF is **strictly stronger** than 3NF: it requires every determinant to be a superkey [1]. 3NF makes one exception — when the dependent attribute is part of a candidate key — and BCNF drops it. So any relation that meets BCNF also meets 3NF, but not the other way round.",
          citations: bcnfCitations,
          followUps: ["Can you give an example that is 3NF but not BCNF?", "Is BCNF always dependency-preserving?"],
          feedback: null,
          createdAt: ago({ days: 1 }),
        },
      ],
    },
    {
      id: "conv_general",
      title: "How to study for a CS exam effectively",
      workspaceId: null,
      lastMessagePreview: "Try active recall and spaced repetition…",
      messageCount: 2,
      createdAt: ago({ days: 4 }),
      updatedAt: ago({ days: 4 }),
      messages: [
        {
          id: "msg_gen_1",
          conversationId: "conv_general",
          role: "user",
          content: "What's an effective way to study for a CS exam in two weeks?",
          citations: [],
          followUps: [],
          feedback: null,
          createdAt: ago({ days: 4, minutes: 1 }),
        },
        {
          id: "msg_gen_2",
          conversationId: "conv_general",
          role: "assistant",
          content:
            "Here's a two-week plan built on **active recall** and **spaced repetition**:\n\n1. **Days 1–3:** Skim every lecture and generate a summary for each one.\n2. **Days 4–10:** Turn each topic into flashcards and short quizzes. Review the cards you miss every day.\n3. **Days 11–13:** Do past papers under timed conditions, then review your mistakes with the tutor.\n4. **Day 14:** Light review only, and get enough sleep.\n\nTip: rewriting notes feels productive, but testing yourself builds stronger memory.",
          citations: [],
          followUps: ["Generate flashcards from my Database Systems sources", "What is spaced repetition?"],
          feedback: null,
          createdAt: ago({ days: 4 }),
        },
      ],
    },
  ];
}
