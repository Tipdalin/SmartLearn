"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FileUploader } from "@/components/shared/file-uploader";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { SelectGroup, SelectItem, SelectLabel } from "@/components/ui/select";
import { useUploadMaterial } from "@/features/classroom/queries";
import { AUDIO_ACCEPT, MAX_UPLOAD_BYTES, VIDEO_ACCEPT } from "@/lib/constants/sources";
import { formatBytes } from "@/lib/utils/format";
import { MATERIAL_TYPES, materialSchema, type MaterialValues } from "@/lib/validations/classroom";
import type { Chapter, MaterialType } from "@/types";
import { FormSelect } from "./form-select";

const TYPE_OPTIONS: Record<MaterialType, { label: string; accept: string; hint: string }> = {
  PPTX: { label: "Slides (PPTX)", accept: ".ppt,.pptx", hint: "PowerPoint slides" },
  PDF: { label: "PDF", accept: ".pdf,application/pdf", hint: "PDF documents and readings" },
  DOCX: { label: "Word (DOCX)", accept: ".doc,.docx", hint: "Word documents and handouts" },
  VIDEO: { label: "Video", accept: VIDEO_ACCEPT, hint: "MP4, MOV or MKV recordings" },
  AUDIO: { label: "Audio", accept: AUDIO_ACCEPT, hint: "MP3, WAV, M4A or OGG recordings" },
  YOUTUBE: { label: "YouTube link", accept: "", hint: "" },
};

function splitList(value: string, lowercase: boolean) {
  const items = value
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => (lowercase ? t.toLowerCase() : t));
  return [...new Set(items)].slice(0, 10);
}

interface UploadMaterialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classroomId: string;
  chapters: Chapter[];
  defaultLessonId: string;
}

const emptyValues = (lessonId: string): MaterialValues => ({
  lessonId,
  title: "",
  description: "",
  type: "PDF",
  tags: "",
  topics: "",
  url: "",
  hasFile: false,
});

export function UploadMaterialDialog({ open, onOpenChange, classroomId, chapters, defaultLessonId }: UploadMaterialDialogProps) {
  const upload = useUploadMaterial();
  const [files, setFiles] = useState<File[]>([]);
  const { register, handleSubmit, reset, control, setValue, formState } = useForm<MaterialValues>({
    resolver: zodResolver(materialSchema),
    defaultValues: emptyValues(defaultLessonId),
  });
  const type = useWatch({ control, name: "type" });
  const option = TYPE_OPTIONS[type];

  useEffect(() => {
    if (open) reset(emptyValues(defaultLessonId));
  }, [open, defaultLessonId, reset]);

  const handleOpenChange = (next: boolean) => {
    if (!next) setFiles([]);
    onOpenChange(next);
  };

  const changeFiles = (next: File[]) => {
    setFiles(next);
    setValue("hasFile", next.length > 0, { shouldValidate: formState.isSubmitted });
  };

  const onSubmit = handleSubmit((values) => {
    const isYoutube = values.type === "YOUTUBE";
    upload.mutate(
      {
        classroomId,
        lessonId: values.lessonId,
        title: values.title,
        description: values.description,
        type: values.type,
        tags: splitList(values.tags, true),
        topics: splitList(values.topics, false),
        file: isYoutube ? undefined : files[0],
        url: isYoutube ? values.url : undefined,
      },
      { onSuccess: () => handleOpenChange(false) },
    );
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent size="lg">
        <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-col">
          <DialogHeader
            title="Upload material"
            description="Uploading a file with the same title as an existing material creates a new version."
          />
          <DialogBody className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <Field label="Type" required>
                    <FormSelect
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);
                        changeFiles([]);
                      }}
                    >
                      {MATERIAL_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {TYPE_OPTIONS[t].label}
                        </SelectItem>
                      ))}
                    </FormSelect>
                  </Field>
                )}
              />
              <Controller
                control={control}
                name="lessonId"
                render={({ field }) => (
                  <Field label="Lesson" required error={formState.errors.lessonId?.message}>
                    <FormSelect value={field.value} onValueChange={field.onChange} placeholder="Choose a lesson">
                      {chapters.map((chapter) => (
                        <SelectGroup key={chapter.id}>
                          <SelectLabel>{chapter.title}</SelectLabel>
                          {chapter.lessons.map((lesson) => (
                            <SelectItem key={lesson.id} value={lesson.id}>
                              {lesson.title}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      ))}
                    </FormSelect>
                  </Field>
                )}
              />
            </div>

            {type === "YOUTUBE" ? (
              <Field label="YouTube link" required error={formState.errors.url?.message}>
                <Input inputMode="url" placeholder="https://www.youtube.com/watch?v=…" {...register("url")} />
              </Field>
            ) : (
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-fg">
                  File
                  <span className="ml-0.5 text-danger" aria-hidden>
                    *
                  </span>
                </span>
                <FileUploader
                  key={type}
                  accept={option.accept}
                  maxBytes={MAX_UPLOAD_BYTES}
                  files={files}
                  onFilesChange={changeFiles}
                  hint={`${option.hint} · up to ${formatBytes(MAX_UPLOAD_BYTES)}`}
                  invalid={Boolean(formState.errors.hasFile)}
                />
                {formState.errors.hasFile && (
                  <p role="alert" className="text-xs font-medium text-danger">
                    {formState.errors.hasFile.message}
                  </p>
                )}
              </div>
            )}

            <Field label="Title" required error={formState.errors.title?.message}>
              <Input placeholder="e.g. Week 3 lecture slides" {...register("title")} />
            </Field>
            <Field label="Description" hint="Optional" error={formState.errors.description?.message}>
              <Textarea rows={2} {...register("description")} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tags" hint="Optional — separate with commas" error={formState.errors.tags?.message}>
                <Input placeholder="slides, week-3" {...register("tags")} />
              </Field>
              <Field label="Topics" hint="Optional — separate with commas" error={formState.errors.topics?.message}>
                <Input placeholder="Normalization, SQL joins" {...register("topics")} />
              </Field>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={upload.isPending}>
              {type === "YOUTUBE" ? "Add video" : "Upload"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
