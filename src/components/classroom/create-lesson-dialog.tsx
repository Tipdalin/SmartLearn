"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { SelectItem } from "@/components/ui/select";
import { useCreateLesson } from "@/features/classroom/queries";
import { lessonSchema, type LessonValues } from "@/lib/validations/classroom";
import type { Chapter } from "@/types";
import { FormSelect } from "./form-select";

interface CreateLessonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classroomId: string;
  chapters: Chapter[];
  onCreated?: (lessonId: string) => void;
}

const NEW_CHAPTER = "new";

export function CreateLessonDialog({ open, onOpenChange, classroomId, chapters, onCreated }: CreateLessonDialogProps) {
  const create = useCreateLesson();
  const { register, handleSubmit, reset, control, formState } = useForm<LessonValues>({
    resolver: zodResolver(lessonSchema),
    defaultValues: { chapterId: NEW_CHAPTER, newChapterTitle: "", title: "", description: "" },
  });
  const chapterId = useWatch({ control, name: "chapterId" });

  useEffect(() => {
    if (open) {
      reset({
        chapterId: chapters.at(-1)?.id ?? NEW_CHAPTER,
        newChapterTitle: "",
        title: "",
        description: "",
      });
    }
  }, [open, chapters, reset]);

  const onSubmit = handleSubmit((values) => {
    const isNew = values.chapterId === NEW_CHAPTER;
    create.mutate(
      {
        classroomId,
        chapterId: isNew ? null : values.chapterId,
        newChapterTitle: isNew ? values.newChapterTitle : undefined,
        title: values.title,
        description: values.description,
      },
      {
        onSuccess: (lesson) => {
          onOpenChange(false);
          onCreated?.(lesson.id);
        },
      },
    );
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-col">
          <DialogHeader title="Create lesson" description="Add a lesson to an existing chapter or start a new chapter." />
          <DialogBody className="flex flex-col gap-4">
            <Controller
              control={control}
              name="chapterId"
              render={({ field }) => (
                <Field label="Chapter" required>
                  <FormSelect value={field.value} onValueChange={field.onChange} placeholder="Choose a chapter">
                    {chapters.map((chapter) => (
                      <SelectItem key={chapter.id} value={chapter.id}>
                        {chapter.title}
                      </SelectItem>
                    ))}
                    <SelectItem value={NEW_CHAPTER} className="font-medium text-primary">
                      + New chapter
                    </SelectItem>
                  </FormSelect>
                </Field>
              )}
            />
            {chapterId === NEW_CHAPTER && (
              <Field label="New chapter title" required error={formState.errors.newChapterTitle?.message}>
                <Input placeholder={`e.g. Chapter ${chapters.length + 1} — Foundations`} {...register("newChapterTitle")} />
              </Field>
            )}
            <Field label="Lesson title" required error={formState.errors.title?.message}>
              <Input placeholder="e.g. Normalization: 1NF to 3NF" autoFocus {...register("title")} />
            </Field>
            <Field label="Description" hint="Optional — what this lesson covers" error={formState.errors.description?.message}>
              <Textarea rows={3} {...register("description")} />
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={create.isPending}>
              Create lesson
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
