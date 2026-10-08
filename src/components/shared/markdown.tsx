"use client";

import { Check, Copy } from "lucide-react";
import { Children, isValidElement, useState, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils/cn";

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

function CodeBlock({ children }: { children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const child = Children.toArray(children)[0];
  const className = isValidElement<{ className?: string }>(child) ? child.props.className : undefined;
  const language = className?.replace("language-", "") ?? "text";
  const code = textOf(children).replace(/\n$/, "");

  return (
    <div className="group/code my-3 overflow-hidden rounded-md border border-border bg-surface-secondary">
      <div className="flex items-center justify-between border-b border-border px-3 py-1.5 text-xs text-fg-muted">
        <span className="font-mono">{language}</span>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 hover:bg-surface-hover hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={copied ? "Copied" : "Copy code"}
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-[13px] leading-relaxed text-fg">{children}</pre>
    </div>
  );
}

interface MarkdownProps {
  content: string;
  className?: string;
  /** Replace inline `[n]` citation markers with custom elements. */
  renderCitation?: (index: number) => ReactNode;
}

function withCitations(children: ReactNode, render?: (index: number) => ReactNode): ReactNode {
  if (!render) return children;
  return Children.map(children, (child) => {
    if (typeof child !== "string") return child;
    const parts = child.split(/(\[\d+\])/g);
    if (parts.length === 1) return child;
    return parts.map((part, i) => {
      const match = part.match(/^\[(\d+)\]$/);
      return match ? <span key={i}>{render(Number(match[1]))}</span> : part;
    });
  });
}

/** Renders AI/user markdown with GFM tables, task lists and copyable code blocks. */
export function Markdown({ content, className, renderCitation }: MarkdownProps) {
  const cite = (children: ReactNode) => withCitations(children, renderCitation);

  const components: Components = {
    p: ({ children }) => <p className="my-2 leading-relaxed first:mt-0 last:mb-0">{cite(children)}</p>,
    li: ({ children, className: liClass }) => (
      <li className={cn("my-1 leading-relaxed", liClass?.includes("task-list-item") && "list-none")}>{cite(children)}</li>
    ),
    td: ({ children }) => <td className="border-b border-border px-3 py-2 align-top">{cite(children)}</td>,
    h1: ({ children }) => <h1 className="mt-5 mb-2 text-xl font-semibold first:mt-0">{children}</h1>,
    h2: ({ children }) => <h2 className="mt-5 mb-2 text-lg font-semibold first:mt-0">{children}</h2>,
    h3: ({ children }) => <h3 className="mt-4 mb-1.5 text-base font-semibold first:mt-0">{children}</h3>,
    ul: ({ children }) => <ul className="my-2 list-disc pl-5 marker:text-fg-muted">{children}</ul>,
    ol: ({ children }) => <ol className="my-2 list-decimal pl-5 marker:text-fg-muted">{children}</ol>,
    a: ({ children, href }) => (
      <a href={href} target="_blank" rel="noreferrer" className="font-medium text-primary underline underline-offset-2">
        {children}
      </a>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-3 border-l-2 border-primary-300 bg-primary-soft/40 py-1 pl-3 text-fg-secondary">{children}</blockquote>
    ),
    table: ({ children }) => (
      <div className="my-3 overflow-x-auto rounded-md border border-border">
        <table className="w-full border-collapse text-left text-sm">{children}</table>
      </div>
    ),
    th: ({ children }) => <th className="border-b border-border bg-surface-secondary px-3 py-2 font-semibold">{children}</th>,
    pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
    code: ({ children, className: codeClass }) =>
      codeClass ? (
        <code className={codeClass}>{children}</code>
      ) : (
        <code className="rounded-sm bg-surface-secondary px-1 py-0.5 font-mono text-[0.9em]">{children}</code>
      ),
    hr: () => <hr className="my-4 border-border" />,
    input: ({ checked }) => (
      <input type="checkbox" checked={checked} readOnly className="mr-1.5 size-3.5 translate-y-0.5 accent-primary" />
    ),
  };

  return (
    <div className={cn("text-sm text-fg [overflow-wrap:anywhere]", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
