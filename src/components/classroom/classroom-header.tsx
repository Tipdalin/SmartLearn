"use client";

import { ChevronLeft, EllipsisVertical, LogOut, Pencil, Trash2, User, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDeleteClassroom, useLeaveClassroom } from "@/features/classroom/queries";
import { pluralize } from "@/lib/utils/format";
import type { ClassroomDetail } from "@/types";
import { ClassroomFormDialog } from "./classroom-form-dialog";
import { InviteDialog } from "./invite-dialog";

type DialogName = "edit" | "invite" | "delete" | "leave" | null;

export function ClassroomHeader({ classroom }: { classroom: ClassroomDetail }) {
  const [dialog, setDialog] = useState<DialogName>(null);
  const deleteClassroom = useDeleteClassroom();
  const leave = useLeaveClassroom();
  const isInstructor = classroom.myRole === "INSTRUCTOR";
  const close = (open: boolean) => !open && setDialog(null);

  return (
    <header className="flex flex-col gap-3">
      <Link
        href="/classroom"
        className="inline-flex w-fit items-center gap-1 rounded-sm text-sm text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ChevronLeft className="size-4" aria-hidden /> Classrooms
      </Link>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-primary">{classroom.subject}</p>
            <Badge tone={isInstructor ? "primary" : "neutral"}>{isInstructor ? "Instructor" : "Student"}</Badge>
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-fg text-balance">{classroom.name}</h1>
          {classroom.description && <p className="mt-1 max-w-3xl text-sm text-fg-muted">{classroom.description}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg-secondary">
            <span className="inline-flex items-center gap-1.5">
              <User className="size-4 text-fg-muted" aria-hidden />
              <span className="sr-only">Instructor:</span> {classroom.instructorName}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4 text-fg-muted" aria-hidden /> {pluralize(classroom.memberCount, "member")}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isInstructor && (
            <Button variant="outline" onClick={() => setDialog("invite")} className="hidden sm:inline-flex">
              <UserPlus aria-hidden /> Invite
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Classroom actions">
                <EllipsisVertical aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {isInstructor ? (
                <>
                  <DropdownMenuItem onSelect={() => setDialog("edit")}>
                    <Pencil aria-hidden /> Edit classroom
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setDialog("invite")}>
                    <UserPlus aria-hidden /> Invite students
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem destructive onSelect={() => setDialog("delete")}>
                    <Trash2 aria-hidden /> Delete classroom
                  </DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem destructive onSelect={() => setDialog("leave")}>
                  <LogOut aria-hidden /> Leave classroom
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {isInstructor && (
        <>
          <ClassroomFormDialog open={dialog === "edit"} onOpenChange={close} classroom={classroom} />
          <InviteDialog open={dialog === "invite"} onOpenChange={close} classroom={classroom} />
          <ConfirmDialog
            open={dialog === "delete"}
            onOpenChange={close}
            title="Delete this classroom?"
            description={
              <>
                <strong className="font-semibold text-fg">{classroom.name}</strong> and all of its lessons, materials and
                activities will be permanently deleted for every member. This can&apos;t be undone.
              </>
            }
            confirmLabel="Delete classroom"
            destructive
            loading={deleteClassroom.isPending}
            onConfirm={() => deleteClassroom.mutate(classroom.id)}
          />
        </>
      )}
      {!isInstructor && (
        <ConfirmDialog
          open={dialog === "leave"}
          onOpenChange={close}
          title="Leave this classroom?"
          description="You'll lose access to its lessons and materials. You can rejoin later with a valid invite code."
          confirmLabel="Leave classroom"
          destructive
          loading={leave.isPending}
          onConfirm={() => leave.mutate(classroom.id)}
        />
      )}
    </header>
  );
}
