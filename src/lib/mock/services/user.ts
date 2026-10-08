import { ApiError } from "@/lib/api/http";
import type { UserApi } from "@/lib/api/user";
import { getDb } from "../db";
import { clone, delay } from "../utils";

export const mockUserApi: UserApi = {
  async getCurrentUser() {
    await delay(200);
    return clone(getDb().user);
  },

  async updateProfile(data) {
    await delay();
    const db = getDb();
    db.user = { ...db.user, ...data };
    return clone(db.user);
  },

  async getPreferences() {
    await delay(250);
    return clone(getDb().preferences);
  },

  async updatePreferences(data) {
    await delay(400);
    const db = getDb();
    db.preferences = clone(data);
    return clone(db.preferences);
  },

  async changePassword({ currentPassword }) {
    await delay(600);
    if (currentPassword === "wrong-password") {
      throw new ApiError(400, "Current password is incorrect.");
    }
  },

  async requestInstructorVerification(institution) {
    await delay(600);
    const db = getDb();
    db.user = { ...db.user, role: "INSTRUCTOR", instructorStatus: "PENDING", institution };
    return clone(db.user);
  },
};
