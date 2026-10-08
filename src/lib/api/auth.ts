import { env } from "@/config/env";
import { mockAuthApi } from "@/lib/mock/services/auth";
import type { User, UserRole } from "@/types";
import { http } from "./http";

export interface LoginRequest {
  email: string;
  password: string;
  remember?: boolean;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  /** Required for instructor applications; reviewed before verification. */
  institution?: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface AuthApi {
  login(data: LoginRequest): Promise<User>;
  register(data: RegisterRequest): Promise<User>;
  logout(): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  resetPassword(data: ResetPasswordRequest): Promise<void>;
}

/** The backend sets an httpOnly session cookie on login; the client never sees the token. */
const httpAuthApi: AuthApi = {
  login: (data) => http.post<User>("/auth/login", data),
  register: (data) => http.post<User>("/auth/register", data),
  logout: () => http.post<void>("/auth/logout"),
  requestPasswordReset: (email) => http.post<void>("/auth/password/forgot", { email }),
  resetPassword: (data) => http.post<void>("/auth/password/reset", data),
};

export const authApi: AuthApi = env.useMockApi ? mockAuthApi : httpAuthApi;
