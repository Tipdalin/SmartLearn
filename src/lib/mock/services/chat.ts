import type { ChatApi } from "@/lib/api/chat";
import type {
  ChatMessage,
  ChatStreamEvent,
  Citation,
  Conversation,
  ConversationDetail,
  SourceDetail,
} from "@/types";
import { getDb } from "../db";
import { clone, createId, delay, notFound, nowIso } from "../utils";

const STOP_WORDS = new Set(
  "the a an is are was were be to of and or in on for with what why how when which who does do i me my you your it this that can should about explain tell give".split(
    " ",
  ),
);

function tokenize(text: string) {
  return text
    .toLowerCase()
    .split(/[^a-z0-9À-￿]+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

interface RankedPassage {
  source: SourceDetail;
  sectionId: string;
  heading: string;
  locator: string;
  content: string;
  score: number;
}

function retrieve(question: string, sources: SourceDetail[], limit = 3): RankedPassage[] {
  const terms = tokenize(question);
  const passages: RankedPassage[] = [];
  for (const source of sources) {
    for (const section of source.sections) {
      const haystack = `${section.heading} ${section.content} ${source.title} ${source.keywords.join(" ")}`.toLowerCase();
      const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 1 : 0), 0);
      if (score > 0) {
        passages.push({
          source,
          sectionId: section.id,
          heading: section.heading,
          locator: section.locator,
          content: section.content,
          score,
        });
      }
    }
  }
  if (passages.length > 0) return passages.sort((a, b) => b.score - a.score).slice(0, limit);

  // Broad questions ("what are the key concepts?") match no specific terms:
  // fall back to the opening section of each source in scope.
  return sources
    .filter((s) => s.sections.length > 0)
    .slice(0, limit)
    .map((source) => {
      const section = source.sections[0]!;
      return {
        source,
        sectionId: section.id,
        heading: section.heading,
        locator: section.locator,
        content: section.content,
        score: 0,
      };
    });
}

function firstSentence(text: string) {
  const match = text.match(/^(.+?[.!?])(\s|$)/);
  return match ? match[1] : text;
}

function composeAnswer(question: string, passages: RankedPassage[], variant: number) {
  if (passages.length === 0) {
    return {
      content:
        "I couldn't find anything about that in your sources yet. Here's what I can do:\n\n- **Add a source** that covers the topic, such as lecture slides or an article.\n- **Rephrase the question** using terms from your materials.\n- Ask me to explain the concept **in general terms**, without citations.\n\nWant a general explanation instead?",
      citations: [] as Citation[],
    };
  }

  const citations: Citation[] = passages.map((p, i) => ({
    index: i + 1,
    sourceId: p.source.id,
    sourceTitle: p.source.title,
    sourceType: p.source.type,
    workspaceId: p.source.workspaceId,
    sectionId: p.sectionId,
    locator: p.locator,
    excerpt: firstSentence(p.content),
  }));

  const intros = [
    `Here's what your sources say about **${passages[0].heading.toLowerCase()}**:`,
    `Good question. Your materials answer it directly:`,
    `Let's break it down using your sources:`,
  ];

  const bullets = passages
    .map((p, i) => `- **${p.heading}** — ${p.content} [${i + 1}]`)
    .join("\n");

  const wantsCode = /\b(code|example|implement|python|snippet)\b/i.test(question);
  const code = wantsCode
    ? "\n\nHere's a minimal example:\n\n```python\ndef gradient_descent(X, y, alpha=0.01, epochs=1000):\n    theta = np.zeros(X.shape[1])\n    for _ in range(epochs):\n        gradient = X.T @ (X @ theta - y) / len(y)\n        theta -= alpha * gradient\n    return theta\n```"
    : "";

  const content = `${intros[variant % intros.length]}\n\n${bullets}${code}\n\n**In short:** ${firstSentence(passages[0].content)} [1]`;
  return { content, citations };
}

function suggestFollowUps(passages: RankedPassage[]) {
  if (passages.length === 0) return ["Explain it in general terms", "What sources should I add?"];
  const source = passages[0].source;
  const suggestions = [
    source.concepts[0] ? `Can you explain “${source.concepts[0]}” with an example?` : null,
    source.definitions[0] ? `What is ${source.definitions[0].term.split(" (")[0]}?` : null,
    `Quiz me on ${source.topics[0] ?? source.title}`,
  ];
  return suggestions.filter((s): s is string => Boolean(s)).slice(0, 3);
}

function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

function toConversation(detail: ConversationDetail): Conversation {
  return {
    id: detail.id,
    title: detail.title,
    workspaceId: detail.workspaceId,
    workspaceName: detail.workspaceName,
    lastMessagePreview: detail.lastMessagePreview,
    messageCount: detail.messageCount,
    createdAt: detail.createdAt,
    updatedAt: detail.updatedAt,
  };
}

export const mockChatApi: ChatApi = {
  async getConversations(workspaceId) {
    await delay();
    return getDb()
      .conversations.filter((c) => workspaceId === undefined || c.workspaceId === workspaceId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((c) => clone(toConversation(c)));
  },

  async getConversation(conversationId) {
    await delay(350);
    const conversation = getDb().conversations.find((c) => c.id === conversationId) ?? notFound("Conversation");
    return clone(conversation);
  },

  async deleteConversation(conversationId) {
    await delay(300);
    const db = getDb();
    db.conversations = db.conversations.filter((c) => c.id !== conversationId);
  },

  async setFeedback(messageId, feedback) {
    await delay(150);
    for (const conversation of getDb().conversations) {
      const message = conversation.messages.find((m) => m.id === messageId);
      if (message) message.feedback = feedback;
    }
  },

  async *streamMessage(request, signal): AsyncGenerator<ChatStreamEvent> {
    const db = getDb();
    const now = nowIso();

    let conversation = request.conversationId
      ? db.conversations.find((c) => c.id === request.conversationId)
      : undefined;

    if (!conversation) {
      const workspace = request.workspaceId ? db.workspaces.find((w) => w.id === request.workspaceId) : undefined;
      conversation = {
        id: createId("conv"),
        title: request.content.length > 60 ? `${request.content.slice(0, 57)}…` : request.content,
        workspaceId: request.workspaceId,
        workspaceName: workspace?.name,
        lastMessagePreview: "",
        messageCount: 0,
        createdAt: now,
        updatedAt: now,
        messages: [],
      };
      db.conversations.unshift(conversation);
    }

    let userMessageId: string;
    let variant = 0;
    if (request.regenerateMessageId) {
      const index = conversation.messages.findIndex((m) => m.id === request.regenerateMessageId);
      userMessageId = conversation.messages[index - 1]?.id ?? "";
      if (index >= 0) conversation.messages.splice(index, 1);
      variant = 1 + Math.floor(Math.random() * 2);
    } else {
      const userMessage: ChatMessage = {
        id: createId("msg"),
        conversationId: conversation.id,
        role: "user",
        content: request.content,
        citations: [],
        followUps: [],
        feedback: null,
        createdAt: now,
      };
      conversation.messages.push(userMessage);
      userMessageId = userMessage.id;
    }

    const assistantId = createId("msg");
    yield { type: "start", conversationId: conversation.id, messageId: assistantId, userMessageId };

    // "Thinking" latency before the first token.
    await wait(600, signal);

    const scope = db.sources.filter(
      (s) =>
        s.status === "READY" &&
        (request.workspaceId ? s.workspaceId === request.workspaceId : true) &&
        (request.sourceIds?.length ? request.sourceIds.includes(s.id) : true),
    );
    const passages = retrieve(request.content, scope);
    const { content, citations } = composeAnswer(request.content, passages, variant);

    const tokens = content.match(/\S+\s*|\s+/g) ?? [content];
    for (const token of tokens) {
      await wait(18 + Math.random() * 30, signal);
      yield { type: "token", value: token };
    }

    yield { type: "citations", citations };
    const followUps = suggestFollowUps(passages);
    yield { type: "followUps", followUps };

    const assistantMessage: ChatMessage = {
      id: assistantId,
      conversationId: conversation.id,
      role: "assistant",
      content,
      citations,
      followUps,
      feedback: null,
      createdAt: nowIso(),
    };
    conversation.messages.push(assistantMessage);
    conversation.messageCount = conversation.messages.length;
    conversation.lastMessagePreview = content.replace(/[*#>`[\]]/g, "").slice(0, 80);
    conversation.updatedAt = assistantMessage.createdAt;

    yield { type: "done", message: clone(assistantMessage) };
  },
};
