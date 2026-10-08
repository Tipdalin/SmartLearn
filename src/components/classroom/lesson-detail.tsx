"use client";

import { NotebookPen, Upload } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import type { Chapter, Lesson } from "@/types";
import { ActivityList } from "./activity-list";
import { MaterialList } from "./material-list";

interface LessonDetailProps {
  lesson: Lesson;
  chapter: Chapter;
  classroomId: string;
  isInstructor: boolean;
  onUpload: (lessonId: string) => void;
}

export function LessonDetail({ lesson, chapter, classroomId, isInstructor, onUpload }: LessonDetailProps) {
  const titleId = useId();
  return (
    <article className="flex flex-col gap-6" aria-labelledby={titleId}>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-fg-muted">{chapter.title}</p>
          <h2 id={titleId} className="mt-0.5 text-xl font-semibold tracking-tight text-fg">
            {lesson.title}
          </h2>
          {lesson.description && <p className="mt-1 text-sm text-fg-secondary">{lesson.description}</p>}
        </div>
        {isInstructor && (
          <Button variant="outline" size="sm" onClick={() => onUpload(lesson.id)} className="self-start">
            <Upload aria-hidden /> Upload material
          </Button>
        )}
      </header>

      {lesson.notes && (
        <aside aria-label="Instructor notes" className="flex gap-3 rounded-md border border-border bg-surface-secondary p-3.5">
          <NotebookPen className="mt-0.5 size-4 shrink-0 text-fg-muted" aria-hidden />
          <div className="min-w-0 text-sm">
            <p className="font-medium text-fg">Instructor notes</p>
            <p className="mt-0.5 whitespace-pre-line text-fg-secondary">{lesson.notes}</p>
          </div>
        </aside>
      )}

      <MaterialList
        materials={lesson.materials}
        classroomId={classroomId}
        isInstructor={isInstructor}
        onUpload={() => onUpload(lesson.id)}
      />

      <ActivityList activities={lesson.activities} classroomId={classroomId} isInstructor={isInstructor} />
    </article>
  );
}
