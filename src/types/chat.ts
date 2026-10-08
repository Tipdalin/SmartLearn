import type { ID, ISODateString } from "./common";
import type { SourceType } from "./source";

export interface Citation {
  /** 1-based index shown inline as [1], [2]… */
  index: number;
  sourceId: ID;
  sourceTitle: string;
  sourceType: SourceType;
  workspaceId: ID;
  /** Section the passage comes from, used to deep-link into the source. */
  sectionId?: ID;
  /** "p. 12", "slide 4", "03:21"… */
  locator: string;
  excerpt: string;
}

export type ChatRole = "user" | "assistant";

export type MessageFeedback = "like" | "dislike" | null;

export interface ChatMessage {
  id: ID;
  conversationId: ID;
  role: ChatRole;
  /** Markdown content. */
  content: string;
  citations: Citation[];
  followUps: string[];
  feedback: MessageFeedback;
  createdAt: ISODateString;
}

export interface Conversation {
  id: ID;
  title: string;
  /** Null for general AI Tutor conversations not tied to a workspace. */
  workspaceId: ID | null;
  workspaceName?: string;
  lastMessagePreview: string;
  messageCount: number;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface ConversationDetail extends Conversation {
  messages: ChatMessage[];
}

export interface SendMessageRequest {
  conversationId: ID | null;
  workspaceId: ID | null;
  content: string;
  /** Restrict retrieval to these sources. Empty = all ready sources. */
  sourceIds?: ID[];
  /** When set, replaces the assistant message with this id. */
  regenerateMessageId?: ID;
}

/**
 * Events emitted while an answer streams. A Spring Boot backend would send
 * these as Server-Sent Events (`event: token`, `event: citations`, …).
 */
export type ChatStreamEvent =
  | { type: "start"; conversationId: ID; messageId: ID; userMessageId: ID }
  | { type: "token"; value: string }
  | { type: "citations"; citations: Citation[] }
  | { type: "followUps"; followUps: string[] }
  | { type: "done"; message: ChatMessage }
  | { type: "error"; message: string };
