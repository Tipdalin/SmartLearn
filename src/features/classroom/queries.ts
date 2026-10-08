"use client";

import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useQuery } from "../use-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { classroomApi } from "@/lib/api/classroom";
import type {
  ClassroomDetail,
  CreateClassroomRequest,
  CreateLessonRequest,
  UpdateClassroomRequest,
  UploadMaterialRequest,
} from "@/types";
import { queryKeys } from "../query-keys";
import { toastError } from "../shared";

export const classroomsQuery = queryOptions({
  queryKey: queryKeys.classrooms.list(),
  queryFn: () => classroomApi.getClassrooms(),
});

export const classroomQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.classrooms.detail(id),
    queryFn: () => classroomApi.getClassroom(id),
  });

export function useClassrooms() {
  return useQuery(classroomsQuery);
}

export function useClassroom(id: string) {
  return useQuery(classroomQuery(id));
}

export function useClassroomPreview(code: string | null) {
  return useQuery({
    queryKey: queryKeys.classrooms.preview(code ?? ""),
    queryFn: () => classroomApi.previewByCode(code!),
    enabled: Boolean(code),
    retry: false,
  });
}

function useInvalidateClassroom() {
  const queryClient = useQueryClient();
  return (id?: string) => {
    if (id) queryClient.invalidateQueries({ queryKey: queryKeys.classrooms.detail(id) });
    queryClient.invalidateQueries({ queryKey: queryKeys.classrooms.list() });
  };
}

export function useCreateClassroom() {
  const invalidate = useInvalidateClassroom();
  const router = useRouter();
  return useMutation({
    mutationFn: (data: CreateClassroomRequest) => classroomApi.createClassroom(data),
    onSuccess: (classroom) => {
      invalidate();
      toast.success(`“${classroom.name}” created`);
      router.push(`/classroom/${classroom.id}`);
    },
    onError: (error) => toastError(error),
  });
}

export function useUpdateClassroom(id: string) {
  const invalidate = useInvalidateClassroom();
  return useMutation({
    mutationFn: (data: UpdateClassroomRequest) => classroomApi.updateClassroom(id, data),
    onSuccess: () => {
      invalidate(id);
      toast.success("Classroom updated");
    },
    onError: (error) => toastError(error),
  });
}

export function useDeleteClassroom() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (id: string) => classroomApi.deleteClassroom(id),
    onSuccess: (_d, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.classrooms.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.classrooms.list() });
      toast.success("Classroom deleted");
      router.push("/classroom");
    },
    onError: (error) => toastError(error),
  });
}

export function useRegenerateInviteCode(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => classroomApi.regenerateInviteCode(id),
    onSuccess: (inviteCode) => {
      queryClient.setQueryData<ClassroomDetail>(queryKeys.classrooms.detail(id), (c) => (c ? { ...c, inviteCode } : c));
      toast.success("New invite code generated. The old code no longer works.");
    },
    onError: (error) => toastError(error),
  });
}

export function useInviteStudents(id: string) {
  return useMutation({
    mutationFn: (emails: string[]) => classroomApi.inviteStudents(id, emails),
    onSuccess: (_d, emails) => toast.success(`Invitations sent to ${emails.length} ${emails.length === 1 ? "person" : "people"}`),
    onError: (error) => toastError(error),
  });
}

export function useRemoveMember(id: string) {
  const invalidate = useInvalidateClassroom();
  return useMutation({
    mutationFn: (userId: string) => classroomApi.removeMember(id, userId),
    onSuccess: () => {
      invalidate(id);
      toast.success("Member removed");
    },
    onError: (error) => toastError(error),
  });
}

export function useJoinClassroom() {
  const invalidate = useInvalidateClassroom();
  const router = useRouter();
  return useMutation({
    mutationFn: (code: string) => classroomApi.joinByCode(code),
    onSuccess: (classroom) => {
      invalidate();
      toast.success(`You joined “${classroom.name}”`);
      router.push(`/classroom/${classroom.id}`);
    },
    onError: (error) => toastError(error),
  });
}

export function useLeaveClassroom() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (id: string) => classroomApi.leaveClassroom(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.classrooms.all });
      toast.success("You left the classroom");
      router.push("/classroom");
    },
    onError: (error) => toastError(error),
  });
}

export function useCreateLesson() {
  const invalidate = useInvalidateClassroom();
  return useMutation({
    mutationFn: (data: CreateLessonRequest) => classroomApi.createLesson(data),
    onSuccess: (_lesson, data) => {
      invalidate(data.classroomId);
      toast.success("Lesson created");
    },
    onError: (error) => toastError(error),
  });
}

export function useUploadMaterial() {
  const invalidate = useInvalidateClassroom();
  return useMutation({
    mutationFn: (data: UploadMaterialRequest) => classroomApi.uploadMaterial(data),
    onSuccess: (material, data) => {
      invalidate(data.classroomId);
      toast.success(material.version > 1 ? `Uploaded version ${material.version}` : "Material uploaded");
    },
    onError: (error) => toastError(error),
  });
}

export function useDeleteMaterial(classroomId: string) {
  const invalidate = useInvalidateClassroom();
  return useMutation({
    mutationFn: (materialId: string) => classroomApi.deleteMaterial(classroomId, materialId),
    onSuccess: () => {
      invalidate(classroomId);
      toast.success("Material deleted");
    },
    onError: (error) => toastError(error),
  });
}

export function useSetActivityCompleted(classroomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ activityId, completed }: { activityId: string; completed: boolean }) =>
      classroomApi.setActivityCompleted(classroomId, activityId, completed),
    onMutate: ({ activityId, completed }) => {
      queryClient.setQueryData<ClassroomDetail>(queryKeys.classrooms.detail(classroomId), (c) =>
        c
          ? {
              ...c,
              chapters: c.chapters.map((ch) => ({
                ...ch,
                lessons: ch.lessons.map((l) => ({
                  ...l,
                  activities: l.activities.map((a) => (a.id === activityId ? { ...a, completed } : a)),
                })),
              })),
            }
          : c,
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.classrooms.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
    onError: (error) => toastError(error),
  });
}
