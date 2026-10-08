"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button, type ButtonProps } from "@/components/ui/button";
import { formatDate, formatRelative } from "@/lib/utils/format";

/** Relative time ("3 hours ago") with the absolute date available on hover and to assistive tech. */
export function RelativeTime({ date, className }: { date: string; className?: string }) {
  return (
    <time dateTime={date} title={formatDate(date)} className={className}>
      {formatRelative(date)}
    </time>
  );
}

export function CopyButton({
  value,
  label = "Copy",
  successMessage = "Copied to clipboard",
  ...props
}: { value: string; label?: string; successMessage?: string } & Omit<ButtonProps, "onClick" | "value">) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        toast.success(successMessage);
        setTimeout(() => setCopied(false), 1500);
      }}
      aria-label={label}
      {...props}
    >
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      {props.size === "icon-sm" || props.size === "icon" ? null : copied ? "Copied" : label}
    </Button>
  );
}
