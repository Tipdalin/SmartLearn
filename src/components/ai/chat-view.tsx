"use client";

import { History, RotateCcw, Sparkles } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ListSkeleton } from "@/components/shared/page-skeleton";
import { ErrorState } from "@/components/shared/states";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useConversation, useConversations, useMessageFeedback } from "@/features/ai-tutor/queries";
import { useChatStream } from "@/features/ai-tutor/use-chat-stream";
import { useSources } from "@/features/sources/queries";
import { useCurrentUser } from "@/features/user/queries";
import { useWorkspaces } from "@/features/workspace/queries";
import type { ChatMessage as ChatMessageType, Source } from "@/types";
import { ChatComposer } from "./chat-composer";
import { ChatMessage, ThinkingIndicator } from "./chat-message";
import { ConversationList } from "./conversation-list";
import { SourceScopePicker } from "./source-scope-picker";

const ALL_WORKSPACES = "all";

interface ChatViewProps {
  /** Set for a workspace chat; null for the global AI Tutor. */
  workspaceId: string | null;
}

/**
 * Full chat experience: conversation history, streaming answers with
 * citations, and source scoping. The selected conversation lives in `?c=`.
 */
export function ChatView({ workspaceId }: ChatViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeId = searchParams.get("c");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [tutorScope, setTutorScope] = useState<string>(ALL_WORKSPACES);

  const conversations = useConversations(workspaceId ?? undefined);

  const select = useCallback(
    (id: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("q");
      if (id) params.set("c", id);
      else params.delete("c");
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
      setHistoryOpen(false);
    },
    [pathname, router, searchParams],
  );

  const history = (
    <ConversationList
      conversations={conversations.data}
      isPending={conversations.isPending}
      isError={conversations.isError}
      onRetry={() => conversations.refetch()}
      activeId={activeId}
      onSelect={select}
      showWorkspace={!workspaceId}
    />
  );

  return (
    <div className="flex min-h-0 flex-1">
      <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-72 shrink-0 border-r border-border bg-surface xl:block" aria-label="Conversation history">
        {history}
      </aside>
      <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
        <SheetContent side="left" title="Conversation history" className="p-0">
          {history}
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-border px-4 py-2 sm:px-6 xl:hidden">
          <Button variant="ghost" size="sm" onClick={() => setHistoryOpen(true)}>
            <History aria-hidden /> History
          </Button>
        </div>
        {/* Remount per conversation so stream state never leaks between chats. */}
        <ChatSession
          key={activeId ?? "new"}
          conversationId={activeId}
          workspaceId={workspaceId}
          tutorScope={tutorScope}
          onTutorScopeChange={setTutorScope}
          onConversationCreated={select}
          initialSourceId={searchParams.get("source")}
          initialQuestion={searchParams.get("q") ?? ""}
        />
      </div>
    </div>
  );
}

interface ChatSessionProps {
  conversationId: string | null;
  workspaceId: string | null;
  tutorScope: string;
  onTutorScopeChange: (scope: string) => void;
  onConversationCreated: (id: string) => void;
  initialSourceId: string | null;
  initialQuestion: string;
}

function ChatSession({
  conversationId,
  workspaceId,
  tutorScope,
  onTutorScopeChange,
  onConversationCreated,
  initialSourceId,
  initialQuestion,
}: ChatSessionProps) {
  const { data: user } = useCurrentUser();
  const conversation = useConversation(conversationId);
  const feedback = useMessageFeedback(conversationId ?? "");
  const workspaces = useWorkspaces();

  // Scope: workspace chats use their workspace; tutor chats use the picked scope
  // for new conversations, or the existing conversation's workspace.
  const scopeWorkspaceId =
    workspaceId ??
    (conversationId ? (conversation.data?.workspaceId ?? null) : tutorScope === ALL_WORKSPACES ? null : tutorScope);

  const sources = useSources(scopeWorkspaceId ?? "");
  const readySources = useMemo<Source[]>(
    () => (scopeWorkspaceId ? (sources.data ?? []).filter((s) => s.status === "READY") : []),
    [scopeWorkspaceId, sources.data],
  );
  const [sourceIds, setSourceIds] = useState<string[]>(initialSourceId ? [initialSourceId] : []);

  const stream = useChatStream({
    conversationId,
    workspaceId: scopeWorkspaceId,
    sourceIds: sourceIds.length ? sourceIds : undefined,
    onConversationCreated,
  });

  const lastSent = useRef("");
  const send = (content: string) => {
    lastSent.current = content;
    stream.send(content);
  };

  const messages: ChatMessageType[] = useMemo(() => {
    const base = (conversation.data?.messages ?? []).filter((m) => m.id !== stream.pending?.replacesId);
    if (!stream.pending) return base;
    return [
      ...base,
      ...(stream.pending.userMessage ? [stream.pending.userMessage] : []),
      ...(stream.status === "thinking" ? [] : [stream.pending.draft]),
    ];
  }, [conversation.data, stream.pending, stream.status]);

  // Keep the newest content in view while streaming, unless the user scrolled up.
  const endRef = useRef<HTMLDivElement>(null);
  const lastContent = messages.at(-1)?.content;
  useEffect(() => {
    const nearBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 240;
    if (nearBottom || stream.status === "thinking") endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, lastContent, stream.status]);

  const lastAssistantIndex = messages.findLastIndex((m) => m.role === "assistant");

  const toolbar = workspaceId ? (
    <SourceScopePicker sources={readySources} selected={sourceIds} onChange={setSourceIds} />
  ) : conversationId ? (
    <span className="px-2 text-xs text-fg-muted">{conversation.data?.workspaceName ?? "All workspaces"}</span>
  ) : (
    <Select value={tutorScope} onValueChange={onTutorScopeChange}>
      <SelectTrigger className="h-8 w-auto max-w-56 border-0 bg-transparent text-xs text-fg-muted hover:bg-surface-hover" aria-label="Answer from">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_WORKSPACES}>All my sources</SelectItem>
        {workspaces.data?.map((w) => (
          <SelectItem key={w.id} value={w.id}>
            {w.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  const showEmpty = !conversationId && messages.length === 0;

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6" aria-live="polite" aria-busy={stream.isBusy}>
        {conversationId && conversation.isPending && <ListSkeleton rows={3} className="h-20" />}
        {conversationId && conversation.isError && (
          <ErrorState description="This conversation couldn't be loaded." onRetry={() => conversation.refetch()} />
        )}

        {showEmpty && (
          <EmptyChat
            sources={readySources}
            isWorkspace={Boolean(workspaceId)}
            onPick={send}
          />
        )}

        {messages.map((message, index) => {
          const isDraft = message.id === "draft";
          const previousUser = messages.slice(0, index).findLast((m) => m.role === "user");
          return (
            <ChatMessage
              key={message.id}
              message={message}
              userName={user?.fullName}
              streaming={isDraft && stream.status === "streaming"}
              isLatest={index === lastAssistantIndex && !stream.isBusy}
              onRegenerate={previousUser ? () => stream.regenerate(message.id, previousUser.content) : undefined}
              onFeedback={(value) => feedback.mutate({ messageId: message.id, feedback: value })}
              onFollowUp={send}
            />
          );
        })}

        {stream.status === "thinking" && <ThinkingIndicator />}

        {stream.status === "error" && stream.error && (
          <Alert
            tone="danger"
            title="The tutor couldn't respond"
            action={
              <Button variant="outline" size="sm" onClick={() => stream.send(lastSent.current)}>
                <RotateCcw aria-hidden /> Retry
              </Button>
            }
          >
            {stream.error}
          </Alert>
        )}
        <div ref={endRef} />
      </div>

      <div className="sticky bottom-16 z-10 bg-gradient-to-t from-background via-background to-background/0 pt-4 pb-3 md:bottom-0 md:pb-5">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <ChatComposer
            onSend={send}
            onStop={stream.stop}
            busy={stream.isBusy}
            toolbar={toolbar}
            initialValue={initialQuestion}
            placeholder={workspaceId ? "Ask anything about your sources…" : "Ask the AI tutor anything…"}
          />
          <p className="mt-2 text-center text-xs text-fg-muted">AI can make mistakes. Check the cited sources.</p>
        </div>
      </div>
    </div>
  );
}

function EmptyChat({ sources, isWorkspace, onPick }: { sources: Source[]; isWorkspace: boolean; onPick: (q: string) => void }) {
  const first = sources[0];
  const prompts = first
    ? [
        `Summarize “${first.title}” in five bullet points`,
        `What are the key concepts I need to know?`,
        `Explain the hardest idea in simple terms`,
        `Quiz me with three questions`,
      ]
    : [
        "How should I plan my study week?",
        "Explain gradient descent with an example",
        "What's the difference between 3NF and BCNF?",
        "Give me tips for remembering Korean vocabulary",
      ];

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 py-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Sparkles className="size-6" aria-hidden />
      </span>
      <div>
        <h2 className="text-lg font-semibold text-fg">{isWorkspace ? "Ask anything about your sources" : "What would you like to learn?"}</h2>
        <p className="mt-1 max-w-md text-sm text-fg-muted">
          {isWorkspace
            ? `Answers are grounded in ${sources.length} ready ${sources.length === 1 ? "source" : "sources"} and include citations you can click.`
            : "The AI tutor searches across your workspaces and cites where each answer comes from."}
        </p>
      </div>
      <div className="grid w-full max-w-xl gap-2 sm:grid-cols-2">
        {prompts.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPick(p)}
            className="rounded-lg border border-border bg-surface px-3.5 py-3 text-left text-sm text-fg-secondary transition-colors hover:border-primary-300 hover:bg-primary-soft/40 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
