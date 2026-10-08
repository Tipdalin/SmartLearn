import type { ID, ISODateString } from "./common";

export type UserRole = "STUDENT" | "INSTRUCTOR";

/**
 * Instructors must be verified before they can create classrooms.
 * Students always have `NOT_REQUESTED`.
 */
export type InstructorVerificationStatus =
  | "NOT_REQUESTED"
  | "PENDING"
  | "VERIFIED"
  | "REJECTED";

export interface User {
  id: ID;
  fullName: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  instructorStatus: InstructorVerificationStatus;
  institution?: string;
  bio?: string;
  createdAt: ISODateString;
}

export type ThemePreference = "light" | "dark" | "system";

export type AiResponseLength = "concise" | "balanced" | "detailed";

export interface UserPreferences {
  language: string;
  theme: ThemePreference;
  notifications: {
    email: boolean;
    push: boolean;
    classroomUpdates: boolean;
    aiGenerationComplete: boolean;
    weeklyDigest: boolean;
  };
  ai: {
    responseLength: AiResponseLength;
    alwaysCiteSources: boolean;
    suggestFollowUps: boolean;
    preferredExplanationStyle: "simple" | "academic" | "socratic";
  };
  privacy: {
    profileVisibleToClassmates: boolean;
    allowUsageAnalytics: boolean;
  };
}

/** Whether the user may perform instructor-only actions such as creating classrooms. */
export function isVerifiedInstructor(user: Pick<User, "role" | "instructorStatus">) {
  return user.role === "INSTRUCTOR" && user.instructorStatus === "VERIFIED";
}
