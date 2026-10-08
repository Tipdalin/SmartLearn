"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, MailCheck } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useRequestPasswordReset, useResetPassword } from "@/features/auth/mutations";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordValues,
  type ResetPasswordValues,
} from "@/lib/validations/auth";
import { PasswordInput } from "./password-input";

function SuccessPanel({ icon: Icon, title, children }: { icon: typeof MailCheck; title: string; children: React.ReactNode }) {
  return (
    <div role="status" className="flex flex-col items-center gap-4 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
        <Icon className="size-6" aria-hidden />
      </span>
      <h2 className="text-lg font-semibold text-fg">{title}</h2>
      {children}
    </div>
  );
}

export function ForgotPasswordForm() {
  const request = useRequestPasswordReset();
  const { register, handleSubmit, formState, getValues } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  if (request.isSuccess) {
    return (
      <SuccessPanel icon={MailCheck} title="Check your email">
        <p className="text-sm text-fg-muted">
          If an account exists for <strong className="text-fg">{getValues("email")}</strong>, we&apos;ve sent a link to reset your
          password. The link expires in 30 minutes.
        </p>
        <Button asChild variant="outline" className="w-full">
          <Link href="/login">Back to log in</Link>
        </Button>
        <Link href="/reset-password?token=demo" className="text-xs text-fg-muted underline">
          Demo: open the reset link
        </Link>
      </SuccessPanel>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit((v) => request.mutate(v.email))} className="flex flex-col gap-4">
      {request.isError && <Alert tone="danger">{request.error.message}</Alert>}
      <Field label="Email" error={formState.errors.email?.message}>
        <Input type="email" autoComplete="email" autoFocus {...register("email")} />
      </Field>
      <Button type="submit" size="lg" loading={request.isPending} className="w-full">
        Send reset link
      </Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const token = useSearchParams().get("token");
  const reset = useResetPassword();
  const { register, handleSubmit, formState } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  if (!token) {
    return (
      <Alert tone="warning" title="Invalid reset link">
        This link is missing its token. <Link href="/forgot-password" className="font-medium underline">Request a new one</Link>.
      </Alert>
    );
  }

  if (reset.isSuccess) {
    return (
      <SuccessPanel icon={CircleCheck} title="Password updated">
        <p className="text-sm text-fg-muted">You can now log in with your new password.</p>
        <Button asChild className="w-full">
          <Link href="/login">Log in</Link>
        </Button>
      </SuccessPanel>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit((v) => reset.mutate({ token, password: v.password }))} className="flex flex-col gap-4">
      {reset.isError && (
        <Alert tone="danger">
          {reset.error.message} <Link href="/forgot-password" className="font-medium underline">Request a new link</Link>
        </Alert>
      )}
      <Field label="New password" error={formState.errors.password?.message} hint="At least 8 characters with a letter and a number">
        <PasswordInput autoComplete="new-password" autoFocus {...register("password")} />
      </Field>
      <Field label="Confirm new password" error={formState.errors.confirmPassword?.message}>
        <PasswordInput autoComplete="new-password" {...register("confirmPassword")} />
      </Field>
      <Button type="submit" size="lg" loading={reset.isPending} className="w-full">
        Update password
      </Button>
    </form>
  );
}
