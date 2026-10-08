"use client";

import { ArrowLeft, BookOpen, FilePlus2, Upload } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sheet, SheetClose, SheetContent } from "@/components/ui/sheet";
import type { Chapter, ClassroomDetail, Lesson } from "@/types";
import { CreateLessonDialog } from "./create-lesson-dialog";
import { LessonDetail } from "./lesson-detail";
import { LessonTree } from "./lesson-tree";
import { UploadMaterialDialog } from "./upload-material-dialog";
import { useMediaQuery } from "./use-media-query";

export interface LessonWithChapter {
  lesson: Lesson;
  chapter: Chapter;
}

function setLessonParam(searchParams: URLSearchParams, lessonId: string | null, mode: "push" | "replace") {
  const params = new URLSearchParams(searchParams.toString());
  if (lessonId) params.set("lesson", lessonId);
  else params.delete("lesson");
  const qs = params.toString();
  const url = qs ? `?${qs}` : window.location.pathname;
  if (mode === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
}

export function CourseTab({ classroom }: { classroom: ClassroomDetail }) {
  const searchParams = useSearchParams();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const isInstructor = classroom.myRole === "INSTRUCTOR";
  const [createOpen, setCreateOpen] = useState(false);
  const [uploadFor, setUploadFor] = useState<string | null | undefined>(undefined);

  const chapters = useMemo(
    () =>
      [...classroom.chapters]
        .sort((a, b) => a.order - b.order)
        .map((ch) => ({ ...ch, lessons: [...ch.lessons].sort((a, b) => a.order - b.order) })),
    [classroom.chapters],
  );
  const allLessons = useMemo<LessonWithChapter[]>(
    () => chapters.flatMap((chapter) => chapter.lessons.map((lesson) => ({ lesson, chapter }))),
    [chapters],
  );

  const paramId = searchParams.get("lesson");
  const fromParam = allLessons.find((l) => l.lesson.id === paramId) ?? null;
  // Desktop always shows a lesson; mobile only opens the detail sheet for an explicit selection.
  const desktopSelection = fromParam ?? allLessons[0] ?? null;

  const selectLesson = (lessonId: string) => setLessonParam(searchParams, lessonId, isDesktop ? "replace" : "push");
  const closeSheet = () => setLessonParam(searchParams, null, "replace");

  const toolbar = isInstructor && (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" onClick={() => setCreateOpen(true)}>
        <FilePlus2 aria-hidden /> Create lesson
      </Button>
      <Button size="sm" onClick={() => setUploadFor(null)} disabled={allLessons.length === 0}>
        <Upload aria-hidden /> Upload material
      </Button>
    </div>
  );

  const dialogs = isInstructor && (
    <>
      <CreateLessonDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        classroomId={classroom.id}
        chapters={chapters}
        onCreated={selectLesson}
      />
      <UploadMaterialDialog
        open={uploadFor !== undefined}
        onOpenChange={(open) => !open && setUploadFor(undefined)}
        classroomId={classroom.id}
        chapters={chapters}
        defaultLessonId={uploadFor ?? desktopSelection?.lesson.id ?? ""}
      />
    </>
  );

  if (allLessons.length === 0) {
    return (
      <>
        <EmptyState
          icon={BookOpen}
          title="No lessons yet"
          description={
            isInstructor
              ? "Organize your course into chapters and lessons, then upload slides, readings and videos."
              : "Your instructor hasn't published any lessons yet. Check back soon."
          }
          action={
            isInstructor ? (
              <Button onClick={() => setCreateOpen(true)}>
                <FilePlus2 aria-hidden /> Create first lesson
              </Button>
            ) : undefined
          }
        />
        {dialogs}
      </>
    );
  }

  const detailProps = {
    classroomId: classroom.id,
    isInstructor,
    onUpload: (lessonId: string) => setUploadFor(lessonId),
  };

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-3">
            <div>
              <p className="text-xs font-medium tracking-wide text-fg-muted uppercase">Course</p>
              <h2 className="text-base font-semibold text-fg">{classroom.courseTitle}</h2>
            </div>
            {toolbar}
          </div>
          <LessonTree
            chapters={chapters}
            selectedId={isDesktop ? (desktopSelection?.lesson.id ?? null) : (fromParam?.lesson.id ?? null)}
            showProgress={!isInstructor}
            onSelect={selectLesson}
          />
        </div>

        <Card className="hidden min-w-0 p-5 lg:block lg:p-6">
          {desktopSelection && <LessonDetail key={desktopSelection.lesson.id} {...desktopSelection} {...detailProps} />}
        </Card>
      </div>

      <Sheet open={!isDesktop && fromParam !== null} onOpenChange={(open) => !open && closeSheet()}>
        {fromParam && (
          <SheetContent title={fromParam.lesson.title} hideHeader className="w-full max-w-none sm:max-w-none">
            <div className="flex items-center gap-2 border-b border-border px-2 py-2">
              <SheetClose asChild>
                <Button variant="ghost" size="sm">
                  <ArrowLeft aria-hidden /> Back to course
                </Button>
              </SheetClose>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-5">
              <LessonDetail key={fromParam.lesson.id} {...fromParam} {...detailProps} />
            </div>
          </SheetContent>
        )}
      </Sheet>

      {dialogs}
    </>
  );
}
