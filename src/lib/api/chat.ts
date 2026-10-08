import { env } from "@/config/env";
import { mockChatApi } from "@/lib/mock/services/chat";
import type {
  ChatStreamEvent,
  Conversation,
  ConversationDetail,
  MessageFeedback,
  SendMessageRequest,
} from "@/types";
import { http, streamSse } from "./http";

export interface ChatApi {
  /** Pass a workspace id to scope the list, `null` for general tutor chats, or omit for all. */
  getConversations(workspaceId?: string | null): Promise<Conversation[]>;
  getConversation(conversationId: string): Promise<ConversationDetail>;
  deleteConversation(conversationId: string): Promise<void>;
  /** Streams the assistant answer as a sequence of events. */
  streamMessage(data: SendMessageRequest, signal?: AbortSignal): AsyncGenerator<ChatStreamEvent>;
  setFeedback(messageId: string, feedback: MessageFeedback): Promise<void>;
}

const httpChatApi: ChatApi = {
  getConversations: (workspaceId) =>
    http.get<Conversation[]>("/conversations", {
      workspaceId: workspaceId === null ? "none" : workspaceId,
    }),
  getConversation: (id) => http.get<ConversationDetail>(`/conversations/${id}`),
  deleteConversation: (id) => http.delete(`/conversations/${id}`),
  streamMessage: (data, signal) => streamSse<ChatStreamEvent>("/chat/stream", data, signal),
  setFeedback: (messageId, feedback) => http.put<void>(`/messages/${messageId}/feedback`, { feedback }),
};

export const chatApi: ChatApi = env.useMockApi ? mockChatApi : httpChatApi;
