"use client";

import { ChevronDown, Library } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Source } from "@/types";
import { SourcePicker } from "./source-picker";

interface SourceScopePickerProps {
  sources: Source[];
  /** Empty array means "all ready sources". */
  selected: string[];
  onChange: (ids: string[]) => void;
}

/** Composer toolbar control to restrict which sources the AI answers from. */
export function SourceScopePicker({ sources, selected, onChange }: SourceScopePickerProps) {
  const label =
    selected.length === 0 || selected.length === sources.length
      ? `All sources (${sources.length})`
      : `${selected.length} of ${sources.length} sources`;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 max-w-full text-fg-muted">
          <Library aria-hidden />
          <span className="truncate">{label}</span>
          <ChevronDown aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent side="top" className="w-80 p-2">
        <p className="px-2 pt-1 pb-2 text-xs text-fg-muted">Answers will only cite the selected sources.</p>
        <div className="max-h-72 overflow-y-auto">
          <SourcePicker
            sources={sources}
            selected={selected.length === 0 ? sources.map((s) => s.id) : selected}
            onChange={(ids) => onChange(ids.length === sources.length ? [] : ids)}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
