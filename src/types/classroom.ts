import type { ID, ISODateString } from "./common";

export type ClassroomMemberRole = "INSTRUCTOR" | "STUDENT";

export interface ClassroomMember {
  userId: ID;
  fullName: string;
  email: string;
  avatarUrl?: string;
  role: ClassroomMemberRole;
  joinedAt: ISODateString;
}

export interface Classroom {
  id: ID;
  name: string;
  subject: string;
  description: string;
  instructorName: string;
  instructorId: ID;
  memberCount: number;
  lessonCount: number;
  inviteCode: string;
  /** Role of the current user in this classroom. */
  myRole: ClassroomMemberRole;
  /** 0–100 for students; null for instructors. */
  myProgress: number | null;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export type MaterialType = "PDF" | "PPTX" | "DOCX" | "VIDEO" | "AUDIO" | "YOUTUBE";

export interface Material {
  id: ID;
  lessonId: ID;
  title: string;
  description: string;
  type: MaterialType;
  tags: string[];
  topics: string[];
  version: number;
  url?: string;
  fileName?: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export type ActivityType = "QUIZ" | "FLASHCARDS" | "READING" | "DISCUSSION";

export interface LearningActivity {
  id: ID;
  lessonId: ID;
  title: string;
  type: ActivityType;
  dueAt: ISODateString | null;
  completed: boolean;
}

export interface Lesson {
  id: ID;
  chapterId: ID;
  title: string;
  description: string;
  order: number;
  notes: string;
  materials: Material[];
  activities: LearningActivity[];
}

export interface Chapter {
  id: ID;
  classroomId: ID;
  title: string;
  order: number;
  lessons: Lesson[];
}

export interface ClassroomDetail extends Classroom {
  courseTitle: string;
  chapters: Chapter[];
  members: ClassroomMember[];
}

/** Public preview shown before joining with an invite code. */
export interface ClassroomPreview {
  id: ID;
  name: string;
  subject: string;
  description: string;
  instructorName: string;
  memberCount: number;
  lessonCount: number;
  alreadyMember: boolean;
}

export interface CreateClassroomRequest {
  name: string;
  subject: string;
  description: string;
}

export type UpdateClassroomRequest = Partial<CreateClassroomRequest>;

export interface CreateLessonRequest {
  classroomId: ID;
  chapterId: ID | null;
  /** Used to create a new chapter when chapterId is null. */
  newChapterTitle?: string;
  title: string;
  description: string;
}

export interface UploadMaterialRequest {
  classroomId: ID;
  lessonId: ID;
  title: string;
  description: string;
  type: MaterialType;
  tags: string[];
  topics: string[];
  file?: File;
  url?: string;
}
