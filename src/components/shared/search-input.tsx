"use client";

import { Search, X } from "lucide-react";
import type { ComponentProps } from "react";
import { inputBaseClass } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";

interface SearchInputProps extends Omit<ComponentProps<"input">, "onChange" | "value"> {
  value: string;
  onValueChange: (value: string) => void;
  /** Accessible label; defaults to the placeholder. */
  label?: string;
}

export function SearchInput({ value, onValueChange, label, placeholder = "Search…", className, ...props }: SearchInputProps) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label ?? placeholder}
        className={cn(inputBaseClass, "h-10 py-2 pr-9 pl-9 [&::-webkit-search-cancel-button]:hidden")}
        {...props}
      />
      {value && (
        <button
          type="button"
          onClick={() => onValueChange("")}
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-1 text-fg-muted hover:bg-surface-hover hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Clear search"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
