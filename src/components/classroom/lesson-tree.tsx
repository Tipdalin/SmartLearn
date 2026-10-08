"use client";

import { ChevronDown, ChevronRight, CircleCheck, FileText } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import type { Chapter, Lesson } from "@/types";

interface LessonTreeProps {
  chapters: Chapter[];
  selectedId: string | null;
  /** Show per-lesson activity completion (students). */
  showProgress: boolean;
  onSelect: (lessonId: string) => void;
}

/** Course → Chapter → Lesson navigation with collapsible chapters. */
export function LessonTree({ chapters, selectedId, showProgress, onSelect }: LessonTreeProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());

  const toggle = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <nav aria-label="Course lessons" className="flex flex-col gap-2">
      {chapters.map((chapter) => {
        const open = !collapsed.has(chapter.id);
        const listId = `chapter-${chapter.id}-lessons`;
        return (
          <section key={chapter.id} className="rounded-lg border border-border bg-surface">
            <h3>
              <button
                type="button"
                onClick={() => toggle(chapter.id)}
                aria-expanded={open}
                aria-controls={listId}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-fg hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              >
                {open ? (
                  <ChevronDown className="size-4 shrink-0 text-fg-muted" aria-hidden />
                ) : (
                  <ChevronRight className="size-4 shrink-0 text-fg-muted" aria-hidden />
                )}
                <span className="min-w-0 flex-1">{chapter.title}</span>
                <span className="shrink-0 text-xs font-normal text-fg-muted tabular-nums">{chapter.lessons.length}</span>
              </button>
            </h3>
            {open && (
              <ul id={listId} className="flex flex-col gap-0.5 px-1.5 pb-1.5">
                {chapter.lessons.length === 0 && (
                  <li className="px-3 py-2 text-xs text-fg-muted">No lessons in this chapter yet</li>
                )}
                {chapter.lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <LessonButton
                      lesson={lesson}
                      selected={lesson.id === selectedId}
                      showProgress={showProgress}
                      onSelect={() => onSelect(lesson.id)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </nav>
  );
}

function LessonButton({
  lesson,
  selected,
  showProgress,
  onSelect,
}: {
  lesson: Lesson;
  selected: boolean;
  showProgress: boolean;
  onSelect: () => void;
}) {
  const total = lesson.activities.length;
  const done = lesson.activities.filter((a) => a.completed).length;
  const complete = total > 0 && done === total;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected ? "page" : undefined}
      className={cn(
        "flex w-full items-start gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected && "bg-primary-soft text-primary-soft-foreground hover:bg-primary-soft",
      )}
    >
      {showProgress && complete ? (
        <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-label="Completed" />
      ) : (
        <FileText className={cn("mt-0.5 size-4 shrink-0", selected ? "text-primary" : "text-fg-muted")} aria-hidden />
      )}
      <span className="min-w-0 flex-1">
        <span className={cn("block font-medium", selected ? "text-primary-soft-foreground" : "text-fg")}>{lesson.title}</span>
        <span className="block text-xs text-fg-muted">
          {lesson.materials.length} {lesson.materials.length === 1 ? "material" : "materials"}
          {showProgress && total > 0 && ` · ${done}/${total} activities done`}
        </span>
      </span>
    </button>
  );
}
