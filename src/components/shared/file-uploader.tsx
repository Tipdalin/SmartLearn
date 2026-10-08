"use client";

import { FileUp, X } from "lucide-react";
import { useId, useRef, useState, type DragEvent } from "react";
import { formatBytes } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

interface FileUploaderProps {
  accept: string;
  multiple?: boolean;
  maxBytes: number;
  files: File[];
  onFilesChange: (files: File[]) => void;
  hint?: string;
  disabled?: boolean;
  invalid?: boolean;
}

/** Drag-and-drop + click-to-browse file picker. Fully keyboard accessible via the native input. */
export function FileUploader({ accept, multiple, maxBytes, files, onFilesChange, hint, disabled, invalid }: FileUploaderProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState<string[]>([]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    const tooLarge = incoming.filter((f) => f.size > maxBytes);
    const accepted = incoming.filter((f) => f.size <= maxBytes);
    setRejected(tooLarge.map((f) => f.name));
    onFilesChange(multiple ? [...files, ...accepted] : accepted.slice(0, 1));
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) addFiles(event.dataTransfer.files);
  };

  return (
    <div className="flex flex-col gap-3">
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border bg-surface-secondary/50 px-6 py-8 text-center transition-colors hover:border-primary-300 hover:bg-primary-soft/40 has-[:focus-visible]:border-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/30",
          dragging && "border-primary bg-primary-soft/60",
          invalid && "border-danger",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
          <FileUp className="size-5" aria-hidden />
        </span>
        <span className="text-sm font-medium text-fg">
          <span className="text-primary">Click to browse</span> or drag and drop
        </span>
        {hint && <span className="text-xs text-fg-muted">{hint}</span>}
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="sr-only"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {rejected.length > 0 && (
        <p role="alert" className="text-xs font-medium text-danger">
          Too large (max {formatBytes(maxBytes)}): {rejected.join(", ")}
        </p>
      )}

      {files.length > 0 && (
        <ul className="flex flex-col gap-1.5" aria-label="Selected files">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface px-3 py-2 text-sm"
            >
              <span className="min-w-0 truncate text-fg">{file.name}</span>
              <span className="flex shrink-0 items-center gap-2 text-xs text-fg-muted">
                {formatBytes(file.size)}
                <button
                  type="button"
                  onClick={() => onFilesChange(files.filter((_, i) => i !== index))}
                  className="rounded-sm p-1 hover:bg-surface-hover hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="size-3.5" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
