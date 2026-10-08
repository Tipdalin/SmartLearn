import { z } from "zod";

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  institution: z.string().trim().max(120),
  bio: z.string().trim().max(280, "Keep your bio under 280 characters"),
});
export type ProfileValues = z.infer<typeof profileSchema>;

export const instructorVerificationSchema = z.object({
  institution: z
    .string()
    .trim()
    .min(2, "Enter the school or organization you teach at")
    .max(120, "Keep this under 120 characters"),
});
export type InstructorVerificationValues = z.infer<typeof instructorVerificationSchema>;
