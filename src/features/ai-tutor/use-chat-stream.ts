"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import { chatApi } from "@/lib/api/chat";
import type { ChatMessage, Citation, ConversationDetail } from "@/types";
import { queryKeys } from "../query-keys";
import { getErrorMessage } from "../shared";

export type StreamStatus = "idle" | "thinking" | "streaming" | "error";

interface PendingTurn {
  /** Optimistic user message; null when regenerating. */
  userMessage: ChatMessage | null;
  /** Assistant message being streamed. */
  draft: ChatMessage;
  /** Id of the assistant message being replaced, if regenerating. */
  replacesId?: string;
}

interface UseChatStreamOptions {
  conversationId: string | null;
  workspaceId: string | null;
  /** Restrict retrieval to these sources. */
  sourceIds?: string[];
  /** Called when the first answer of a new conversation completes. */
  onConversationCreated?: (conversationId: string) => void;
}

function emptyDraft(conversationId: string): ChatMessage {
  return {
    id: "draft",
    conversationId,
    role: "assistant",
    content: "",
    citations: [],
    followUps: [],
    feedback: null,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Drives a streaming AI answer. Works with any `chatApi.streamMessage`
 * implementation (mock generator or SSE from the backend).
 */
export function useChatStream({ conversationId, workspaceId, sourceIds, onConversationCreated }: UseChatStreamOptions) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<StreamStatus>("idle");
  const [pending, setPending] = useState<PendingTurn | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(
    async (content: string, regenerateMessageId?: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setError(null);
      setStatus("thinking");
      const now = new Date().toISOString();
      const userMessage: ChatMessage | null = regenerateMessageId
        ? null
        : {
            id: `local_${now}`,
            conversationId: conversationId ?? "new",
            role: "user",
            content,
            citations: [],
            followUps: [],
            feedback: null,
            createdAt: now,
          };
      setPending({ userMessage, draft: emptyDraft(conversationId ?? "new"), replacesId: regenerateMessageId });

      let activeConversationId = conversationId;
      let serverUserMessageId: string | null = null;
      let text = "";
      let citations: Citation[] = [];

      try {
        for await (const event of chatApi.streamMessage(
          { conversationId, workspaceId, content, sourceIds, regenerateMessageId },
          controller.signal,
        )) {
          switch (event.type) {
            case "start":
              activeConversationId = event.conversationId;
              serverUserMessageId = event.userMessageId;
              break;
            case "token":
              text += event.value;
              setStatus("streaming");
              setPending((p) => (p ? { ...p, draft: { ...p.draft, content: text } } : p));
              break;
            case "citations":
              citations = event.citations;
              setPending((p) => (p ? { ...p, draft: { ...p.draft, citations } } : p));
              break;
            case "followUps":
              setPending((p) => (p ? { ...p, draft: { ...p.draft, followUps: event.followUps } } : p));
              break;
            case "error":
              throw new Error(event.message);
            case "done": {
              const finalMessage = event.message;
              const id = activeConversationId!;
              queryClient.setQueryData<ConversationDetail>(queryKeys.conversations.detail(id), (existing) => {
                const base: ConversationDetail = existing ?? {
                  id,
                  title: content.slice(0, 60),
                  workspaceId,
                  lastMessagePreview: "",
                  messageCount: 0,
                  createdAt: now,
                  updatedAt: now,
                  messages: [],
                };
                const messages = base.messages.filter((m) => m.id !== regenerateMessageId);
                if (userMessage) {
                  messages.push({ ...userMessage, id: serverUserMessageId ?? userMessage.id, conversationId: id });
                }
                messages.push(finalMessage);
                return { ...base, messages, messageCount: messages.length, updatedAt: finalMessage.createdAt };
              });
              setPending(null);
              setStatus("idle");
              queryClient.invalidateQueries({ queryKey: [...queryKeys.conversations.all, "list"] });
              if (!conversationId) onConversationCreated?.(id);
              break;
            }
          }
        }
      } catch (err) {
        if (controller.signal.aborted) {
          // Keep what has streamed so far as a stopped draft.
          setStatus("idle");
          setPending((p) =>
            p ? { ...p, draft: { ...p.draft, content: `${text}${text ? "\n\n" : ""}_Response stopped._` } } : p,
          );
          return;
        }
        setError(getErrorMessage(err, "The AI tutor couldn't answer. Please try again."));
        setStatus("error");
      }
    },
    [conversationId, workspaceId, sourceIds, queryClient, onConversationCreated],
  );

  const send = useCallback((content: string) => run(content.trim()), [run]);

  const regenerate = useCallback(
    (assistantMessageId: string, previousUserContent: string) => run(previousUserContent, assistantMessageId),
    [run],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setPending(null);
    setStatus("idle");
    setError(null);
  }, []);

  return {
    status,
    isBusy: status === "thinking" || status === "streaming",
    pending,
    error,
    send,
    regenerate,
    stop,
    reset,
  };
}
