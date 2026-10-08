import {
  Bell,
  Bot,
  Languages,
  Lock,
  Monitor,
  Moon,
  Palette,
  ShieldCheck,
  Smartphone,
  Sun,
  User,
  UserCog,
  type LucideIcon,
} from "lucide-react";
import type { AiResponseLength, ThemePreference, UserPreferences } from "@/types";

/* ---------- Sections ---------- */

export const SETTINGS_SECTION_IDS = [
  "profile",
  "account",
  "appearance",
  "notifications",
  "language",
  "ai",
  "privacy",
  "security",
] as const;

export type SettingsSectionId = (typeof SETTINGS_SECTION_IDS)[number];

export interface SettingsSection {
  id: SettingsSectionId;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const SETTINGS_SECTIONS: SettingsSection[] = [
  { id: "profile", label: "Profile", description: "How you appear to classmates and instructors.", icon: User },
  { id: "account", label: "Account", description: "Your email, role and instructor verification.", icon: UserCog },
  { id: "appearance", label: "Appearance", description: "Choose how SmartLearn looks on this device.", icon: Palette },
  { id: "notifications", label: "Notifications", description: "Decide what we notify you about and where.", icon: Bell },
  { id: "language", label: "Language", description: "The language used across the interface.", icon: Languages },
  { id: "ai", label: "AI preferences", description: "Tune how the AI tutor answers your questions.", icon: Bot },
  { id: "privacy", label: "Privacy", description: "Control your visibility and data.", icon: ShieldCheck },
  { id: "security", label: "Security", description: "Password, sessions and sign-in protection.", icon: Lock },
];

export function isSettingsSection(value: string): value is SettingsSectionId {
  return (SETTINGS_SECTION_IDS as readonly string[]).includes(value);
}

export function getSettingsSection(id: SettingsSectionId) {
  return SETTINGS_SECTIONS.find((s) => s.id === id)!;
}

/* ---------- Appearance ---------- */

export const THEME_OPTIONS: { value: ThemePreference; label: string; description: string; icon: LucideIcon }[] = [
  { value: "light", label: "Light", description: "Bright surfaces, ideal for daytime.", icon: Sun },
  { value: "dark", label: "Dark", description: "Easier on the eyes in low light.", icon: Moon },
  { value: "system", label: "System", description: "Follow your device setting.", icon: Monitor },
];

/* ---------- Language ---------- */

export const LANGUAGE_OPTIONS: { value: string; label: string; englishName: string }[] = [
  { value: "en", label: "English", englishName: "English" },
  { value: "ko", label: "한국어", englishName: "Korean" },
  { value: "km", label: "ភាសាខ្មែរ", englishName: "Khmer" },
  { value: "ja", label: "日本語", englishName: "Japanese" },
];

/* ---------- Preference switches ---------- */

export interface PreferenceToggle<K extends string> {
  key: K;
  label: string;
  description: string;
}

export const NOTIFICATION_TOGGLES: PreferenceToggle<keyof UserPreferences["notifications"]>[] = [
  { key: "email", label: "Email notifications", description: "Receive important updates in your inbox." },
  { key: "push", label: "Push notifications", description: "Get alerts in your browser while SmartLearn is open." },
  { key: "classroomUpdates", label: "Classroom updates", description: "New materials, lessons and announcements from instructors." },
  { key: "aiGenerationComplete", label: "AI generation complete", description: "When quizzes, flashcards or summaries finish generating." },
  { key: "weeklyDigest", label: "Weekly digest", description: "A Monday summary of your progress and what to review." },
];

export const PRIVACY_TOGGLES: PreferenceToggle<keyof UserPreferences["privacy"]>[] = [
  {
    key: "profileVisibleToClassmates",
    label: "Visible to classmates",
    description: "Classmates can see your name, avatar and bio in shared classrooms.",
  },
  {
    key: "allowUsageAnalytics",
    label: "Usage analytics",
    description: "Share anonymous usage data to help us improve SmartLearn.",
  },
];

export const AI_TOGGLES: PreferenceToggle<"alwaysCiteSources" | "suggestFollowUps">[] = [
  { key: "alwaysCiteSources", label: "Always cite sources", description: "Answers include citations to your uploaded material." },
  { key: "suggestFollowUps", label: "Suggest follow-up questions", description: "Show suggested next questions after each answer." },
];

export const AI_RESPONSE_LENGTH_OPTIONS: { value: AiResponseLength; label: string; description: string }[] = [
  { value: "concise", label: "Concise", description: "Short, direct answers." },
  { value: "balanced", label: "Balanced", description: "Enough detail to understand, without padding." },
  { value: "detailed", label: "Detailed", description: "Thorough explanations with examples." },
];

export const AI_EXPLANATION_STYLE_OPTIONS: {
  value: UserPreferences["ai"]["preferredExplanationStyle"];
  label: string;
  description: string;
}[] = [
  { value: "simple", label: "Simple", description: "Plain language and everyday analogies." },
  { value: "academic", label: "Academic", description: "Precise terminology, like a textbook." },
  { value: "socratic", label: "Socratic", description: "Guides you with questions to reason it out." },
];

/* ---------- Security ---------- */

export interface ActiveSession {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
  icon: LucideIcon;
}

/** Static sample until the backend exposes a sessions endpoint. */
export const ACTIVE_SESSIONS: ActiveSession[] = [
  { id: "s1", device: "Chrome on Windows", location: "Phnom Penh, Cambodia", lastActive: "Active now", current: true, icon: Monitor },
  { id: "s2", device: "Safari on iPhone", location: "Phnom Penh, Cambodia", lastActive: "2 hours ago", current: false, icon: Smartphone },
  { id: "s3", device: "Firefox on macOS", location: "Seoul, South Korea", lastActive: "3 days ago", current: false, icon: Monitor },
];
