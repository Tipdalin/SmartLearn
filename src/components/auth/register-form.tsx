"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BookOpen, GraduationCap, MailCheck, ShieldCheck, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/primitives";
import { useRegister } from "@/features/auth/mutations";
import { cn } from "@/lib/utils/cn";
import { registerSchema, type RegisterValues } from "@/lib/validations/auth";
import type { UserRole } from "@/types";
import { PasswordInput } from "./password-input";

const roles: { value: UserRole; label: string; description: string; icon: LucideIcon }[] = [
  { value: "STUDENT", label: "Student", description: "Study with AI and join classrooms", icon: BookOpen },
  { value: "INSTRUCTOR", label: "Instructor", description: "Create classrooms and share materials", icon: GraduationCap },
];

export function RegisterForm() {
  const registerUser = useRegister();
  const { register, handleSubmit, control, formState } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "STUDENT",
      fullName: "",
      email: "",
      institution: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });
  const role = useWatch({ control, name: "role" });

  if (registerUser.isSuccess) {
    const pending = registerUser.data.instructorStatus === "PENDING";
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
          {pending ? <ShieldCheck className="size-6" aria-hidden /> : <MailCheck className="size-6" aria-hidden />}
        </span>
        <div>
          <h2 className="text-lg font-semibold text-fg">Welcome, {registerUser.data.fullName.split(" ")[0]}!</h2>
          <p className="mt-1 text-sm text-fg-muted">
            {pending
              ? "Your instructor application is under review. You can use every student feature right away; creating classrooms unlocks once you're verified."
              : "Your account is ready. Create a workspace and upload your first source to get started."}
          </p>
        </div>
        <Button asChild size="lg" className="w-full">
          <Link href="/dashboard">Go to dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(({ fullName, email, password, role: r, institution }) =>
        registerUser.mutate({ fullName, email, password, role: r, institution: r === "INSTRUCTOR" ? institution : undefined }),
      )}
      className="flex flex-col gap-4"
    >
      {registerUser.isError && <Alert tone="danger">{registerUser.error.message}</Alert>}

      <Controller
        control={control}
        name="role"
        render={({ field }) => (
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-fg">I am a…</legend>
            <div role="radiogroup" className="grid grid-cols-2 gap-2">
              {roles.map((r) => {
                const checked = field.value === r.value;
                return (
                  <button
                    key={r.value}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    onClick={() => field.onChange(r.value)}
                    className={cn(
                      "flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      checked ? "border-primary bg-primary-soft/60" : "border-border hover:bg-surface-hover",
                    )}
                  >
                    <r.icon className={cn("size-5", checked ? "text-primary" : "text-fg-muted")} aria-hidden />
                    <span className="text-sm font-medium text-fg">{r.label}</span>
                    <span className="text-xs text-fg-muted">{r.description}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}
      />

      {role === "INSTRUCTOR" && (
        <Alert tone="info">Instructor accounts are verified by our team before you can create classrooms. This usually takes 1–2 business days.</Alert>
      )}

      <Field label="Full name" error={formState.errors.fullName?.message}>
        <Input autoComplete="name" {...register("fullName")} />
      </Field>
      <Field label="Email" error={formState.errors.email?.message}>
        <Input type="email" autoComplete="email" placeholder="you@school.edu" {...register("email")} />
      </Field>
      {role === "INSTRUCTOR" && (
        <Field label="School or organization" required error={formState.errors.institution?.message} hint="Used to verify your instructor status">
          <Input autoComplete="organization" {...register("institution")} />
        </Field>
      )}
      <Field label="Password" error={formState.errors.password?.message} hint="At least 8 characters with a letter and a number">
        <PasswordInput autoComplete="new-password" {...register("password")} />
      </Field>
      <Field label="Confirm password" error={formState.errors.confirmPassword?.message}>
        <PasswordInput autoComplete="new-password" {...register("confirmPassword")} />
      </Field>
      <div className="flex flex-col gap-1">
        <div className="flex items-start gap-2">
          <Controller
            control={control}
            name="acceptTerms"
            render={({ field }) => (
              <Checkbox
                id="terms"
                checked={field.value}
                onCheckedChange={(c) => field.onChange(c === true)}
                aria-invalid={formState.errors.acceptTerms ? true : undefined}
                className="mt-0.5"
              />
            )}
          />
          <Label htmlFor="terms" className="font-normal text-fg-secondary">
            I agree to the Terms of Service and Privacy Policy
          </Label>
        </div>
        {formState.errors.acceptTerms && (
          <p role="alert" className="text-xs font-medium text-danger">
            {formState.errors.acceptTerms.message}
          </p>
        )}
      </div>
      <Button type="submit" size="lg" loading={registerUser.isPending} className="mt-2 w-full">
        Create account
      </Button>
    </form>
  );
}
