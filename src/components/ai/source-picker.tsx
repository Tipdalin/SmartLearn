"use client";

import { Checkbox } from "@/components/ui/primitives";
import { SourceTypeIcon } from "@/components/sources/source-type-icon";
import { SOURCE_TYPE_LABELS } from "@/lib/constants/sources";
import type { Source } from "@/types";

interface SourcePickerProps {
  sources: Source[];
  selected: string[];
  onChange: (ids: string[]) => void;
}

/** Checkbox list of ready sources with a select-all toggle. */
export function SourcePicker({ sources, selected, onChange }: SourcePickerProps) {
  const allSelected = sources.length > 0 && selected.length === sources.length;
  const toggle = (id: string, checked: boolean) =>
    onChange(checked ? [...selected, id] : selected.filter((s) => s !== id));

  if (sources.length === 0) {
    return <p className="py-6 text-center text-sm text-fg-muted">No ready sources yet. Add a source and wait for processing to finish.</p>;
  }

  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="sr-only">Sources</legend>
      <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm font-medium hover:bg-surface-hover">
        <Checkbox
          checked={allSelected ? true : selected.length > 0 ? "indeterminate" : false}
          onCheckedChange={(checked) => onChange(checked === true ? sources.map((s) => s.id) : [])}
        />
        Select all ({sources.length})
      </label>
      <div className="h-px bg-border" />
      {sources.map((source) => (
        <label key={source.id} className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 hover:bg-surface-hover">
          <Checkbox checked={selected.includes(source.id)} onCheckedChange={(checked) => toggle(source.id, checked === true)} />
          <SourceTypeIcon type={source.type} size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm text-fg">{source.title}</span>
            <span className="block text-xs text-fg-muted">{SOURCE_TYPE_LABELS[source.type]}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
