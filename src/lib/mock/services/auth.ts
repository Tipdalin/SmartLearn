import type { AuthApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/http";
import { getDb } from "../db";
import { clone, delay } from "../utils";

export const mockAuthApi: AuthApi = {
  async login({ email, password }) {
    await delay(700);
    if (password === "wrong-password") {
      throw new ApiError(401, "Incorrect email or password.");
    }
    const db = getDb();
    db.user.email = email;
    return clone(db.user);
  },

  async register({ fullName, email, role, institution }) {
    await delay(900);
    const db = getDb();
    db.user = {
      ...db.user,
      fullName,
      email,
      role,
      institution,
      // Instructor accounts start unverified and are reviewed by an admin.
      instructorStatus: role === "INSTRUCTOR" ? "PENDING" : "NOT_REQUESTED",
    };
    return clone(db.user);
  },

  async logout() {
    await delay(200);
  },

  async requestPasswordReset() {
    await delay(800);
  },

  async resetPassword({ token }) {
    await delay(800);
    if (token === "expired") throw new ApiError(400, "This reset link has expired.");
  },
};
