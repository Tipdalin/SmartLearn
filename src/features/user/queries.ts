"use client";

import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useQuery } from "../use-query";
import { toast } from "sonner";
import { userApi, type ChangePasswordRequest, type UpdateProfileRequest } from "@/lib/api/user";
import type { UserPreferences } from "@/types";
import { queryKeys } from "../query-keys";
import { toastError } from "../shared";

export const currentUserQuery = queryOptions({
  queryKey: queryKeys.user.me,
  queryFn: () => userApi.getCurrentUser(),
  staleTime: 5 * 60_000,
});

export const preferencesQuery = queryOptions({
  queryKey: queryKeys.user.preferences,
  queryFn: () => userApi.getPreferences(),
  staleTime: 5 * 60_000,
});

export function useCurrentUser() {
  return useQuery(currentUserQuery);
}

export function usePreferences() {
  return useQuery(preferencesQuery);
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateProfileRequest) => userApi.updateProfile(data),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.user.me, user);
      toast.success("Profile updated");
    },
    onError: (error) => toastError(error),
  });
}

export function useUpdatePreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UserPreferences) => userApi.updatePreferences(data),
    onMutate: async (data) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.user.preferences });
      const previous = queryClient.getQueryData<UserPreferences>(queryKeys.user.preferences);
      queryClient.setQueryData(queryKeys.user.preferences, data);
      return { previous };
    },
    onError: (error, _data, context) => {
      queryClient.setQueryData(queryKeys.user.preferences, context?.previous);
      toastError(error);
    },
    onSuccess: () => toast.success("Preferences saved"),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: ChangePasswordRequest) => userApi.changePassword(data),
    onSuccess: () => toast.success("Password changed"),
  });
}

export function useRequestInstructorVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (institution: string) => userApi.requestInstructorVerification(institution),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.user.me, user);
      toast.success("Verification requested. We'll email you once it's reviewed.");
    },
    onError: (error) => toastError(error),
  });
}
