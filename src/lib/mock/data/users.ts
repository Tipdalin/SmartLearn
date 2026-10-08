import type { User, UserPreferences } from "@/types";
import { ago } from "../utils";

export function seedCurrentUser(): User {
  return {
    id: "usr_dara",
    fullName: "Dara Sok",
    email: "dara.sok@example.edu",
    role: "INSTRUCTOR",
    instructorStatus: "VERIFIED",
    institution: "Korea Software HRD Center",
    bio: "Backend developer in training. Teaching an intro databases section this term.",
    createdAt: ago({ days: 210 }),
  };
}

export function seedPreferences(): UserPreferences {
  return {
    language: "en",
    theme: "system",
    notifications: {
      email: true,
      push: true,
      classroomUpdates: true,
      aiGenerationComplete: true,
      weeklyDigest: false,
    },
    ai: {
      responseLength: "balanced",
      alwaysCiteSources: true,
      suggestFollowUps: true,
      preferredExplanationStyle: "simple",
    },
    privacy: {
      profileVisibleToClassmates: true,
      allowUsageAnalytics: false,
    },
  };
}
