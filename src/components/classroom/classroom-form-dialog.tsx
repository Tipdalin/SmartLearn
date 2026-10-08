"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { useCreateClassroom, useUpdateClassroom } from "@/features/classroom/queries";
import { classroomSchema, type ClassroomValues } from "@/lib/validations/classroom";
import type { Classroom } from "@/types";

interface ClassroomFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When provided, the dialog edits this classroom instead of creating one. */
  classroom?: Pick<Classroom, "id" | "name" | "subject" | "description">;
}

const defaults: ClassroomValues = { name: "", subject: "", description: "" };

export function ClassroomFormDialog({ open, onOpenChange, classroom }: ClassroomFormDialogProps) {
  const create = useCreateClassroom();
  const update = useUpdateClassroom(classroom?.id ?? "");
  const mutation = classroom ? update : create;

  const { register, handleSubmit, reset, formState } = useForm<ClassroomValues>({
    resolver: zodResolver(classroomSchema),
    defaultValues: defaults,
  });

  useEffect(() => {
    if (open) {
      reset(
        classroom
          ? { name: classroom.name, subject: classroom.subject, description: classroom.description }
          : defaults,
      );
    }
  }, [open, classroom, reset]);

  const onSubmit = handleSubmit((values) => mutation.mutate(values, { onSuccess: () => onOpenChange(false) }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-col">
          <DialogHeader
            title={classroom ? "Edit classroom" : "Create classroom"}
            description={
              classroom
                ? undefined
                : "Organize your course into chapters and lessons, then invite students with a code or link."
            }
          />
          <DialogBody className="flex flex-col gap-4">
            <Field label="Class name" required error={formState.errors.name?.message}>
              <Input placeholder="e.g. Intro to Databases — Section B" autoFocus {...register("name")} />
            </Field>
            <Field label="Subject" required error={formState.errors.subject?.message}>
              <Input placeholder="e.g. Databases" {...register("subject")} />
            </Field>
            <Field
              label="Description"
              hint="Optional — what students will learn and how the class runs"
              error={formState.errors.description?.message}
            >
              <Textarea rows={3} {...register("description")} />
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={mutation.isPending}>
              {classroom ? "Save changes" : "Create classroom"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
