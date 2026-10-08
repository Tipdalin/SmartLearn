"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useChangePassword } from "@/features/user/queries";
import { changePasswordSchema, type ChangePasswordValues } from "@/lib/validations/auth";
import { ACTIVE_SESSIONS } from "./settings-config";
import { SettingsCard } from "./settings-shared";

export function SecuritySettings() {
  return (
    <div className="flex flex-col gap-6">
      <ChangePasswordForm />
      <ActiveSessions />
      <SettingsCard
        title="Two-factor authentication"
        description="Add an extra layer of security with an authenticator app."
        action={<Badge tone="neutral">Coming soon</Badge>}
      >
        <div className="flex items-start gap-3 rounded-md bg-surface-secondary p-3.5">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-fg-muted" aria-hidden />
          <p className="text-sm text-fg-secondary">
            We&apos;re working on two-factor authentication. You&apos;ll be able to enable it here once it&apos;s available.
          </p>
        </div>
      </SettingsCard>
    </div>
  );
}

const emptyPasswords: ChangePasswordValues = { currentPassword: "", newPassword: "", confirmPassword: "" };

function ChangePasswordForm() {
  const changePassword = useChangePassword();
  const { register, handleSubmit, reset, formState } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: emptyPasswords,
  });

  const onSubmit = handleSubmit(({ currentPassword, newPassword }) =>
    changePassword.mutate({ currentPassword, newPassword }, { onSuccess: () => reset(emptyPasswords) }),
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <SettingsCard title="Change password" description="Use at least 8 characters with a mix of letters and numbers.">
        <div className="flex max-w-md flex-col gap-4">
          {changePassword.isError && (
            <Alert tone="danger" title="Couldn't change your password">
              {changePassword.error.message}
            </Alert>
          )}
          <Field label="Current password" required error={formState.errors.currentPassword?.message}>
            <Input type="password" autoComplete="current-password" {...register("currentPassword")} />
          </Field>
          <Field label="New password" required error={formState.errors.newPassword?.message}>
            <Input type="password" autoComplete="new-password" {...register("newPassword")} />
          </Field>
          <Field label="Confirm new password" required error={formState.errors.confirmPassword?.message}>
            <Input type="password" autoComplete="new-password" {...register("confirmPassword")} />
          </Field>
          <div>
            <Button type="submit" loading={changePassword.isPending}>
              Update password
            </Button>
          </div>
        </div>
      </SettingsCard>
    </form>
  );
}

function ActiveSessions() {
  return (
    <SettingsCard title="Active sessions" description="Devices currently signed in to your account.">
      <ul className="divide-y divide-border">
        {ACTIVE_SESSIONS.map((session) => {
          const Icon = session.icon;
          return (
            <li key={session.id} className="flex items-center gap-3 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-secondary text-fg-secondary">
                <Icon className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-fg">
                  {session.device}
                  {session.current && <Badge tone="success">This device</Badge>}
                </p>
                <p className="text-xs text-fg-muted">
                  {session.location} · {session.lastActive}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </SettingsCard>
  );
}
