"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeCheck, GraduationCap, LogOut, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { QueryState } from "@/components/shared/query-state";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useLogout } from "@/features/auth/mutations";
import { useCurrentUser, useRequestInstructorVerification } from "@/features/user/queries";
import { instructorVerificationSchema, type InstructorVerificationValues } from "@/lib/validations/settings";
import type { User } from "@/types";
import { SettingsCard, SettingsSkeleton } from "./settings-shared";

export function AccountSettings() {
  const user = useCurrentUser();
  return (
    <QueryState query={user} loading={<SettingsSkeleton rows={3} />} errorTitle="Couldn't load your account">
      {(data) => (
        <div className="flex flex-col gap-6">
          <AccountDetails user={data} />
          <InstructorVerification user={data} />
          <SessionActions />
          <DangerZone />
        </div>
      )}
    </QueryState>
  );
}

function AccountDetails({ user }: { user: User }) {
  return (
    <SettingsCard title="Account details">
      <dl className="grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm font-medium text-fg">Email</dt>
          <dd className="mt-1 text-sm break-all text-fg-secondary">{user.email}</dd>
          <dd className="mt-0.5 text-xs text-fg-muted">Contact support to change your email address.</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-fg">Role</dt>
          <dd className="mt-1">
            <Badge tone={user.role === "INSTRUCTOR" ? "primary" : "neutral"}>
              <GraduationCap aria-hidden />
              {user.role === "INSTRUCTOR" ? "Instructor" : "Student"}
            </Badge>
          </dd>
        </div>
      </dl>
    </SettingsCard>
  );
}

function InstructorVerification({ user }: { user: User }) {
  const status = user.role === "STUDENT" ? "NOT_REQUESTED" : user.instructorStatus;

  if (status === "VERIFIED") {
    return (
      <SettingsCard
        title="Instructor verification"
        action={
          <Badge tone="success">
            <BadgeCheck aria-hidden />
            Verified instructor
          </Badge>
        }
      >
        <p className="text-sm text-fg-secondary">
          You can create classrooms and share material with students
          {user.institution ? <> at {user.institution}</> : null}.
        </p>
      </SettingsCard>
    );
  }

  if (status === "PENDING") {
    return (
      <SettingsCard title="Instructor verification">
        <Alert tone="info" title="Your application is under review">
          We&apos;re verifying your instructor status{user.institution ? ` at ${user.institution}` : ""}. This usually takes
          1–2 business days and we&apos;ll email you once it&apos;s done.
        </Alert>
      </SettingsCard>
    );
  }

  return (
    <SettingsCard
      title={status === "REJECTED" ? "Instructor verification" : "Apply to become an instructor"}
      description="Verified instructors can create classrooms, publish lessons and track student progress."
    >
      <div className="flex flex-col gap-4">
        {status === "REJECTED" && (
          <Alert tone="warning" title="We couldn't verify your previous application">
            Check that your institution name is correct and apply again.
          </Alert>
        )}
        <VerificationForm
          defaultInstitution={user.institution ?? ""}
          submitLabel={status === "REJECTED" ? "Re-apply" : "Apply for verification"}
        />
      </div>
    </SettingsCard>
  );
}

function VerificationForm({ defaultInstitution, submitLabel }: { defaultInstitution: string; submitLabel: string }) {
  const request = useRequestInstructorVerification();
  const { register, handleSubmit, formState } = useForm<InstructorVerificationValues>({
    resolver: zodResolver(instructorVerificationSchema),
    defaultValues: { institution: defaultInstitution },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => request.mutate(values.institution))}
      className="flex flex-col gap-3 sm:flex-row sm:items-start"
    >
      <Field
        label="Institution"
        required
        hint="The school or organization where you teach"
        error={formState.errors.institution?.message}
        className="flex-1"
      >
        <Input autoComplete="organization" placeholder="e.g. Royal University of Phnom Penh" {...register("institution")} />
      </Field>
      <Button type="submit" loading={request.isPending} className="sm:mt-6.5">
        {submitLabel}
      </Button>
    </form>
  );
}

function SessionActions() {
  const logout = useLogout();
  return (
    <SettingsCard title="Sign out" description="Sign out of SmartLearn on this device.">
      <Button variant="outline" onClick={() => logout.mutate()} loading={logout.isPending}>
        <LogOut aria-hidden />
        Log out
      </Button>
    </SettingsCard>
  );
}

function DangerZone() {
  const [open, setOpen] = useState(false);
  return (
    <Card className="border-danger/40">
      <CardHeader title="Danger zone" />
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-fg">Delete account</p>
          <p className="mt-0.5 text-sm text-fg-muted">
            Permanently delete your account, workspaces and all study material. This can&apos;t be undone.
          </p>
        </div>
        <Button variant="destructive" onClick={() => setOpen(true)} className="self-start sm:self-auto">
          <Trash2 aria-hidden />
          Delete account
        </Button>
      </CardContent>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete your account?"
        description="All of your workspaces, sources, notes, quizzes and flashcards will be permanently removed. You'll also leave every classroom you've joined."
        confirmLabel="Delete account"
        destructive
        onConfirm={() => {
          setOpen(false);
          toast.success("Account deletion requested");
        }}
      />
    </Card>
  );
}
