import { z } from "zod";

export const classroomSchema = z.object({
  name: z.string().trim().min(3, "Enter a class name").max(80),
  subject: z.string().trim().min(2, "Enter a subject").max(60),
  description: z.string().trim().max(500, "Keep it under 500 characters"),
});
export type ClassroomValues = z.infer<typeof classroomSchema>;

/** Accepts a raw code ("AIF-7K2Q") or an invite link containing `?code=` or `/join/CODE`. */
export const joinCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(4, "Enter the code your instructor shared")
    .transform((value) => {
      const match = value.match(/(?:code=|\/join\/)([A-Za-z0-9-]+)/);
      return (match?.[1] ?? value).toUpperCase();
    })
    .pipe(z.string().regex(/^[A-Z0-9]{3}-[A-Z0-9]{4}$/, "Codes look like ABC-1234")),
});
export type JoinCodeInput = z.input<typeof joinCodeSchema>;
export type JoinCodeValues = z.output<typeof joinCodeSchema>;

export const lessonSchema = z
  .object({
    chapterId: z.string(),
    newChapterTitle: z.string().trim().max(80),
    title: z.string().trim().min(2, "Enter a lesson title").max(100),
    description: z.string().trim().max(300),
  })
  .refine((v) => v.chapterId !== "new" || v.newChapterTitle.length >= 2, {
    path: ["newChapterTitle"],
    message: "Name the new chapter",
  });
export type LessonValues = z.infer<typeof lessonSchema>;

export const MATERIAL_TYPES = ["PDF", "PPTX", "DOCX", "VIDEO", "AUDIO", "YOUTUBE"] as const;

export const materialSchema = z
  .object({
    lessonId: z.string().min(1, "Choose a lesson"),
    title: z.string().trim().min(2, "Enter a title").max(100),
    description: z.string().trim().max(300),
    type: z.enum(MATERIAL_TYPES),
    tags: z.string().max(200),
    topics: z.string().max(200),
    url: z.string().trim(),
    hasFile: z.boolean(),
  })
  .refine((v) => v.type !== "YOUTUBE" || /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(v.url), {
    path: ["url"],
    message: "Enter a valid YouTube link",
  })
  .refine((v) => v.type === "YOUTUBE" || v.hasFile, {
    path: ["hasFile"],
    message: "Choose a file to upload",
  });
export type MaterialValues = z.infer<typeof materialSchema>;

export const inviteSchema = z.object({
  emails: z
    .string()
    .trim()
    .min(3, "Enter at least one email")
    .refine(
      (v) => v.split(/[\s,;]+/).filter(Boolean).every((e) => z.email().safeParse(e).success),
      "One or more emails are invalid",
    ),
});
export type InviteValues = z.infer<typeof inviteSchema>;
