"use client";

import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useQuery } from "../use-query";
import { toast } from "sonner";
import { chatApi } from "@/lib/api/chat";
import type { ConversationDetail, MessageFeedback } from "@/types";
import { queryKeys } from "../query-keys";
import { toastError } from "../shared";

export const conversationsQuery = (workspaceId?: string | null) =>
  queryOptions({
    queryKey: queryKeys.conversations.list(workspaceId),
    queryFn: () => chatApi.getConversations(workspaceId),
  });

export const conversationQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.conversations.detail(id),
    queryFn: () => chatApi.getConversation(id),
  });

/** `undefined` lists every conversation, `null` only general tutor chats. */
export function useConversations(workspaceId?: string | null) {
  return useQuery(conversationsQuery(workspaceId));
}

export function useConversation(id: string | null) {
  return useQuery({ ...conversationQuery(id ?? ""), enabled: Boolean(id) });
}

export function useDeleteConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => chatApi.deleteConversation(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.conversations.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
      toast.success("Conversation deleted");
    },
    onError: (error) => toastError(error),
  });
}

export function useMessageFeedback(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ messageId, feedback }: { messageId: string; feedback: MessageFeedback }) =>
      chatApi.setFeedback(messageId, feedback),
    onMutate: ({ messageId, feedback }) => {
      queryClient.setQueryData<ConversationDetail>(queryKeys.conversations.detail(conversationId), (c) =>
        c ? { ...c, messages: c.messages.map((m) => (m.id === messageId ? { ...m, feedback } : m)) } : c,
      );
    },
    onError: (error) => toastError(error),
  });
}
