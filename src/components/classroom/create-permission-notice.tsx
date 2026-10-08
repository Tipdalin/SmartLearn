import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import type { User } from "@/types";

/** Explains why the current user can't create classrooms (pending/rejected verification, or a student account). */
export function CreatePermissionNotice({ user }: { user: Pick<User, "role" | "instructorStatus"> }) {
  if (user.role === "INSTRUCTOR") {
    if (user.instructorStatus === "PENDING") {
      return (
        <div id="create-permission-notice">
          <Alert tone="info" title="Instructor verification pending">
            We&apos;re reviewing your instructor application. You&apos;ll be able to create classrooms once your account is
            verified. You can still join classrooms as a student in the meantime.
          </Alert>
        </div>
      );
    }
    if (user.instructorStatus === "REJECTED") {
      return (
        <Alert tone="warning" title="Instructor verification was not approved">
          You can&apos;t create classrooms right now.{" "}
          <Link href="/settings/account" className="font-medium underline underline-offset-2">
            Review your application
          </Link>{" "}
          to update your details and apply again.
        </Alert>
      );
    }
    return null;
  }

  return (
    <p className="text-sm text-fg-muted">
      Teaching a course?{" "}
      <Link href="/settings/account" className="font-medium text-primary underline-offset-4 hover:underline">
        Apply to become an instructor
      </Link>{" "}
      to create your own classrooms.
    </p>
  );
}
