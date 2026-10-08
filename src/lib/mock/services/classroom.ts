import type { ClassroomApi } from "@/lib/api/classroom";
import { ApiError } from "@/lib/api/http";
import { isVerifiedInstructor, type Classroom, type ClassroomDetail, type Lesson, type Material } from "@/types";
import { getDb } from "../db";
import { clone, createId, delay, notFound, nowIso } from "../utils";

function find(id: string) {
  return getDb().classrooms.find((c) => c.id === id) ?? notFound("Classroom");
}

function requireInstructor(classroom: ClassroomDetail) {
  if (classroom.myRole !== "INSTRUCTOR") {
    throw new ApiError(403, "Only the classroom instructor can do this.");
  }
}

function toClassroom(detail: ClassroomDetail): Classroom {
  return {
    id: detail.id,
    name: detail.name,
    subject: detail.subject,
    description: detail.description,
    instructorName: detail.instructorName,
    instructorId: detail.instructorId,
    memberCount: detail.members.length || detail.memberCount,
    lessonCount: detail.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0),
    inviteCode: detail.inviteCode,
    myRole: detail.myRole,
    myProgress: detail.myProgress,
    createdAt: detail.createdAt,
    updatedAt: detail.updatedAt,
  };
}

function generateCode(prefix: string) {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const suffix = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
  return `${prefix.slice(0, 3).toUpperCase().padEnd(3, "X")}-${suffix}`;
}

function normalizeCode(code: string) {
  return code.trim().toUpperCase().replace(/^.*[?&/]code[=/]/i, "");
}

function findByCode(code: string) {
  const db = getDb();
  const normalized = normalizeCode(code);
  return (
    db.classrooms.find((c) => c.inviteCode === normalized) ??
    db.joinableClassrooms.find((c) => c.inviteCode === normalized)
  );
}

function recomputeProgress(classroom: ClassroomDetail) {
  if (classroom.myRole !== "STUDENT") return;
  const activities = classroom.chapters.flatMap((ch) => ch.lessons.flatMap((l) => l.activities));
  classroom.myProgress = activities.length
    ? Math.round((activities.filter((a) => a.completed).length / activities.length) * 100)
    : 0;
}

export const mockClassroomApi: ClassroomApi = {
  async getClassrooms() {
    await delay();
    return getDb()
      .classrooms.map((c) => clone(toClassroom(c)))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async getClassroom(id) {
    await delay(400);
    const classroom = find(id);
    return clone({ ...classroom, ...toClassroom(classroom) });
  },

  async createClassroom(data) {
    await delay(700);
    const db = getDb();
    if (!isVerifiedInstructor(db.user)) {
      throw new ApiError(403, "Your instructor account must be verified before you can create classrooms.");
    }
    const now = nowIso();
    const classroom: ClassroomDetail = {
      id: createId("cls"),
      ...data,
      instructorName: db.user.fullName,
      instructorId: db.user.id,
      memberCount: 1,
      lessonCount: 0,
      inviteCode: generateCode(data.subject || data.name),
      myRole: "INSTRUCTOR",
      myProgress: null,
      createdAt: now,
      updatedAt: now,
      courseTitle: data.name,
      chapters: [],
      members: [
        {
          userId: db.user.id,
          fullName: db.user.fullName,
          email: db.user.email,
          role: "INSTRUCTOR",
          joinedAt: now,
        },
      ],
    };
    db.classrooms.unshift(classroom);
    return clone(toClassroom(classroom));
  },

  async updateClassroom(id, data) {
    await delay(400);
    const classroom = find(id);
    requireInstructor(classroom);
    Object.assign(classroom, data, { updatedAt: nowIso() });
    return clone(toClassroom(classroom));
  },

  async deleteClassroom(id) {
    await delay(500);
    const db = getDb();
    requireInstructor(find(id));
    db.classrooms = db.classrooms.filter((c) => c.id !== id);
  },

  async regenerateInviteCode(id) {
    await delay(400);
    const classroom = find(id);
    requireInstructor(classroom);
    classroom.inviteCode = generateCode(classroom.subject);
    return classroom.inviteCode;
  },

  async inviteStudents(id) {
    await delay(600);
    requireInstructor(find(id));
  },

  async removeMember(id, userId) {
    await delay(400);
    const classroom = find(id);
    requireInstructor(classroom);
    classroom.members = classroom.members.filter((m) => m.userId !== userId);
    classroom.memberCount = classroom.members.length;
  },

  async previewByCode(code) {
    await delay(600);
    const classroom = findByCode(code);
    if (!classroom) throw new ApiError(404, "No classroom matches that code. Check it and try again.");
    const alreadyMember = getDb().classrooms.some((c) => c.id === classroom.id);
    return {
      id: classroom.id,
      name: classroom.name,
      subject: classroom.subject,
      description: classroom.description,
      instructorName: classroom.instructorName,
      memberCount: classroom.memberCount,
      lessonCount: classroom.lessonCount,
      alreadyMember,
    };
  },

  async joinByCode(code) {
    await delay(700);
    const db = getDb();
    const classroom = findByCode(code);
    if (!classroom) throw new ApiError(404, "No classroom matches that code.");
    if (!db.classrooms.some((c) => c.id === classroom.id)) {
      db.joinableClassrooms = db.joinableClassrooms.filter((c) => c.id !== classroom.id);
      classroom.members.push({
        userId: db.user.id,
        fullName: db.user.fullName,
        email: db.user.email,
        role: "STUDENT",
        joinedAt: nowIso(),
      });
      classroom.memberCount += 1;
      db.classrooms.unshift(classroom);
    }
    return clone(toClassroom(classroom));
  },

  async leaveClassroom(id) {
    await delay(400);
    const db = getDb();
    const classroom = find(id);
    if (classroom.myRole === "INSTRUCTOR") {
      throw new ApiError(400, "Instructors can't leave their own classroom. Delete it instead.");
    }
    db.classrooms = db.classrooms.filter((c) => c.id !== id);
  },

  async createLesson({ classroomId, chapterId, newChapterTitle, title, description }) {
    await delay(500);
    const classroom = find(classroomId);
    requireInstructor(classroom);

    let chapter = classroom.chapters.find((ch) => ch.id === chapterId);
    if (!chapter) {
      chapter = {
        id: createId("ch"),
        classroomId,
        title: newChapterTitle || `Chapter ${classroom.chapters.length + 1}`,
        order: classroom.chapters.length + 1,
        lessons: [],
      };
      classroom.chapters.push(chapter);
    }

    const lesson: Lesson = {
      id: createId("les"),
      chapterId: chapter.id,
      title,
      description,
      order: chapter.lessons.length + 1,
      notes: "",
      materials: [],
      activities: [],
    };
    chapter.lessons.push(lesson);
    classroom.updatedAt = nowIso();
    return clone(lesson);
  },

  async uploadMaterial({ classroomId, lessonId, file, ...data }) {
    await delay(900);
    const classroom = find(classroomId);
    requireInstructor(classroom);
    const lesson =
      classroom.chapters.flatMap((ch) => ch.lessons).find((l) => l.id === lessonId) ?? notFound("Lesson");

    const now = nowIso();
    const existing = lesson.materials.find((m) => m.title.toLowerCase() === data.title.toLowerCase());
    const material: Material = {
      id: createId("mat"),
      lessonId,
      ...data,
      fileName: file?.name,
      version: existing ? existing.version + 1 : 1,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    lesson.materials = [...lesson.materials.filter((m) => m !== existing), material];
    classroom.updatedAt = now;
    return clone(material);
  },

  async deleteMaterial(classroomId, materialId) {
    await delay(300);
    const classroom = find(classroomId);
    requireInstructor(classroom);
    classroom.chapters.forEach((ch) =>
      ch.lessons.forEach((l) => (l.materials = l.materials.filter((m) => m.id !== materialId))),
    );
  },

  async setActivityCompleted(classroomId, activityId, completed) {
    await delay(200);
    const classroom = find(classroomId);
    const activity = classroom.chapters
      .flatMap((ch) => ch.lessons.flatMap((l) => l.activities))
      .find((a) => a.id === activityId);
    if (!activity) notFound("Activity");
    activity.completed = completed;
    recomputeProgress(classroom);
  },
};
