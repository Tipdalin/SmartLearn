"use client";

import { RefreshCw, Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";
import { Markdown } from "@/components/shared/markdown";
import { CopyButton } from "@/components/shared/misc";
import { Button } from "@/components/ui/button";
import { Avatar, Tooltip } from "@/components/ui/primitives";
import { cn } from "@/lib/utils/cn";
import type { ChatMessage as ChatMessageType, MessageFeedback } from "@/types";
import { Citation, CitationList } from "./citation";

interface ChatMessageProps {
  message: ChatMessageType;
  userName?: string;
  streaming?: boolean;
  /** Only the latest answer offers follow-ups and regenerate. */
  isLatest?: boolean;
  onRegenerate?: () => void;
  onFeedback?: (feedback: MessageFeedback) => void;
  onFollowUp?: (question: string) => void;
}

export function ChatMessage({ message, userName = "You", streaming, isLatest, onRegenerate, onFeedback, onFollowUp }: ChatMessageProps) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end gap-3">
        <div className="max-w-[85%] rounded-lg rounded-tr-sm bg-primary px-3.5 py-2.5 text-sm whitespace-pre-wrap text-primary-foreground sm:max-w-[75%]">
          {message.content}
        </div>
        <Avatar name={userName} size="sm" className="hidden sm:inline-flex" />
      </div>
    );
  }

  const byIndex = new Map(message.citations.map((c) => [c.index, c]));
  const done = !streaming;

  return (
    <div className="flex gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary" aria-hidden>
        <Sparkles className="size-3.5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <span className="sr-only">AI Tutor said:</span>
        <div className={cn(streaming && "[&>div>*:last-child]:after:ml-0.5 [&>div>*:last-child]:after:inline-block [&>div>*:last-child]:after:h-4 [&>div>*:last-child]:after:w-1.5 [&>div>*:last-child]:after:translate-y-0.5 [&>div>*:last-child]:after:animate-blink [&>div>*:last-child]:after:bg-primary [&>div>*:last-child]:after:content-['']")}>
          <Markdown
            content={message.content || " "}
            renderCitation={(index) => {
              const citation = byIndex.get(index);
              return citation ? <Citation citation={citation} /> : `[${index}]`;
            }}
          />
        </div>

        {done && <CitationList citations={message.citations} />}

        {done && message.id !== "draft" && (
          <div className="-ml-2 flex items-center gap-0.5">
            <CopyButton value={message.content} size="icon-sm" label="Copy response" successMessage="Response copied" />
            {onRegenerate && isLatest && (
              <Tooltip content="Regenerate">
                <Button variant="ghost" size="icon-sm" onClick={onRegenerate} aria-label="Regenerate response">
                  <RefreshCw aria-hidden />
                </Button>
              </Tooltip>
            )}
            {onFeedback && (
              <>
                <Tooltip content="Helpful">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Helpful"
                    aria-pressed={message.feedback === "like"}
                    onClick={() => onFeedback(message.feedback === "like" ? null : "like")}
                    className={cn(message.feedback === "like" && "text-primary")}
                  >
                    <ThumbsUp className={cn(message.feedback === "like" && "fill-current")} aria-hidden />
                  </Button>
                </Tooltip>
                <Tooltip content="Not helpful">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Not helpful"
                    aria-pressed={message.feedback === "dislike"}
                    onClick={() => onFeedback(message.feedback === "dislike" ? null : "dislike")}
                    className={cn(message.feedback === "dislike" && "text-danger")}
                  >
                    <ThumbsDown className={cn(message.feedback === "dislike" && "fill-current")} aria-hidden />
                  </Button>
                </Tooltip>
              </>
            )}
          </div>
        )}

        {done && isLatest && onFollowUp && message.followUps.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-medium text-fg-muted">Follow-up questions</p>
            <div className="flex flex-wrap gap-2">
              {message.followUps.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onFollowUp(q)}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 text-left text-sm text-fg-secondary transition-colors hover:border-primary-300 hover:bg-primary-soft/40 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ThinkingIndicator() {
  return (
    <div className="flex gap-3" role="status">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary" aria-hidden>
        <Sparkles className="size-3.5 animate-pulse" />
      </span>
      <div className="flex items-center gap-1.5 py-2 text-sm text-fg-muted">
        <span className="flex gap-1" aria-hidden>
          <span className="size-1.5 animate-bounce rounded-full bg-fg-muted [animation-delay:-0.3s]" />
          <span className="size-1.5 animate-bounce rounded-full bg-fg-muted [animation-delay:-0.15s]" />
          <span className="size-1.5 animate-bounce rounded-full bg-fg-muted" />
        </span>
        Searching your sources…
      </div>
    </div>
  );
}
