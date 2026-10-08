import { env } from "@/config/env";
import { mockClassroomApi } from "@/lib/mock/services/classroom";
import type {
  Classroom,
  ClassroomDetail,
  ClassroomPreview,
  CreateClassroomRequest,
  CreateLessonRequest,
  Lesson,
  Material,
  UpdateClassroomRequest,
  UploadMaterialRequest,
} from "@/types";
import { http } from "./http";

export interface ClassroomApi {
  getClassrooms(): Promise<Classroom[]>;
  getClassroom(id: string): Promise<ClassroomDetail>;
  createClassroom(data: CreateClassroomRequest): Promise<Classroom>;
  updateClassroom(id: string, data: UpdateClassroomRequest): Promise<Classroom>;
  deleteClassroom(id: string): Promise<void>;
  regenerateInviteCode(id: string): Promise<string>;
  inviteStudents(id: string, emails: string[]): Promise<void>;
  removeMember(id: string, userId: string): Promise<void>;
  previewByCode(code: string): Promise<ClassroomPreview>;
  joinByCode(code: string): Promise<Classroom>;
  leaveClassroom(id: string): Promise<void>;
  createLesson(data: CreateLessonRequest): Promise<Lesson>;
  uploadMaterial(data: UploadMaterialRequest): Promise<Material>;
  deleteMaterial(classroomId: string, materialId: string): Promise<void>;
  setActivityCompleted(classroomId: string, activityId: string, completed: boolean): Promise<void>;
}

const httpClassroomApi: ClassroomApi = {
  getClassrooms: () => http.get<Classroom[]>("/classrooms"),
  getClassroom: (id) => http.get<ClassroomDetail>(`/classrooms/${id}`),
  createClassroom: (data) => http.post<Classroom>("/classrooms", data),
  updateClassroom: (id, data) => http.patch<Classroom>(`/classrooms/${id}`, data),
  deleteClassroom: (id) => http.delete(`/classrooms/${id}`),
  regenerateInviteCode: (id) => http.post<string>(`/classrooms/${id}/invite-code`),
  inviteStudents: (id, emails) => http.post<void>(`/classrooms/${id}/invitations`, { emails }),
  removeMember: (id, userId) => http.delete(`/classrooms/${id}/members/${userId}`),
  previewByCode: (code) => http.get<ClassroomPreview>(`/classrooms/preview`, { code }),
  joinByCode: (code) => http.post<Classroom>("/classrooms/join", { code }),
  leaveClassroom: (id) => http.post<void>(`/classrooms/${id}/leave`),
  createLesson: ({ classroomId, ...data }) => http.post<Lesson>(`/classrooms/${classroomId}/lessons`, data),
  uploadMaterial: ({ classroomId, lessonId, file, ...data }) => {
    const form = new FormData();
    if (file) form.append("file", file);
    form.append("metadata", new Blob([JSON.stringify(data)], { type: "application/json" }));
    return http.post<Material>(`/classrooms/${classroomId}/lessons/${lessonId}/materials`, form);
  },
  deleteMaterial: (classroomId, materialId) => http.delete(`/classrooms/${classroomId}/materials/${materialId}`),
  setActivityCompleted: (classroomId, activityId, completed) =>
    http.put<void>(`/classrooms/${classroomId}/activities/${activityId}/completion`, { completed }),
};

export const classroomApi: ClassroomApi = env.useMockApi ? mockClassroomApi : httpClassroomApi;
