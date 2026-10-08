import { env } from "@/config/env";
import { mockUserApi } from "@/lib/mock/services/user";
import type { User, UserPreferences } from "@/types";
import { http } from "./http";

export type UpdateProfileRequest = Partial<Pick<User, "fullName" | "bio" | "institution" | "avatarUrl">>;

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UserApi {
  getCurrentUser(): Promise<User>;
  updateProfile(data: UpdateProfileRequest): Promise<User>;
  getPreferences(): Promise<UserPreferences>;
  updatePreferences(data: UserPreferences): Promise<UserPreferences>;
  changePassword(data: ChangePasswordRequest): Promise<void>;
  requestInstructorVerification(institution: string): Promise<User>;
}

const httpUserApi: UserApi = {
  getCurrentUser: () => http.get<User>("/users/me"),
  updateProfile: (data) => http.patch<User>("/users/me", data),
  getPreferences: () => http.get<UserPreferences>("/users/me/preferences"),
  updatePreferences: (data) => http.put<UserPreferences>("/users/me/preferences", data),
  changePassword: (data) => http.post<void>("/users/me/password", data),
  requestInstructorVerification: (institution) =>
    http.post<User>("/users/me/instructor-verification", { institution }),
};

export const userApi: UserApi = env.useMockApi ? mockUserApi : httpUserApi;
