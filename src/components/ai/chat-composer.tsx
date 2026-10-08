"use client";

import { ArrowUp, Square } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface ChatComposerProps {
  onSend: (content: string) => void;
  onStop: () => void;
  busy: boolean;
  placeholder?: string;
  /** Extra controls rendered in the toolbar (e.g. source scope picker). */
  toolbar?: ReactNode;
  initialValue?: string;
  disabled?: boolean;
}

/** Enter sends, Shift+Enter adds a new line. The send button becomes Stop while streaming. */
export function ChatComposer({ onSend, onStop, busy, placeholder = "Ask anything about your sources…", toolbar, initialValue = "", disabled }: ChatComposerProps) {
  const [value, setValue] = useState(initialValue);
  const ref = useRef<HTMLTextAreaElement>(null);
  const canSend = value.trim().length > 0 && !busy && !disabled;

  const send = () => {
    if (!canSend) return;
    onSend(value);
    setValue("");
    ref.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      className="rounded-xl border border-border bg-surface shadow-sm transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/25"
    >
      <label htmlFor="chat-input" className="sr-only">
        Message the AI tutor
      </label>
      <textarea
        id="chat-input"
        ref={ref}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        rows={1}
        disabled={disabled}
        className="field-sizing-content block max-h-48 min-h-12 w-full resize-none bg-transparent px-4 pt-3 pb-1 text-sm text-fg placeholder:text-fg-muted focus:outline-none disabled:opacity-50"
      />
      <div className="flex items-center justify-between gap-2 px-2 pb-2">
        <div className="flex min-w-0 items-center gap-1">{toolbar}</div>
        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-fg-muted sm:inline">
            <kbd className="font-sans">Shift</kbd> + <kbd className="font-sans">Enter</kbd> for new line
          </span>
          {busy ? (
            <Button type="button" size="icon-sm" variant="secondary" onClick={onStop} aria-label="Stop generating">
              <Square className="fill-current" aria-hidden />
            </Button>
          ) : (
            <Button type="submit" size="icon-sm" disabled={!canSend} aria-label="Send message" className={cn(!canSend && "opacity-40")}>
              <ArrowUp aria-hidden />
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
