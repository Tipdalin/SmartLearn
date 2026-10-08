"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/primitives";
import { useLogin } from "@/features/auth/mutations";
import { loginSchema, type LoginValues } from "@/lib/validations/auth";
import { PasswordInput } from "./password-input";

export function LoginForm() {
  const login = useLogin();
  const { register, handleSubmit, control, formState } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });

  return (
    <form noValidate onSubmit={handleSubmit((v) => login.mutate(v))} className="flex flex-col gap-4">
      {login.isError && <Alert tone="danger">{login.error.message}</Alert>}
      <Field label="Email" error={formState.errors.email?.message}>
        <Input type="email" autoComplete="email" placeholder="you@school.edu" {...register("email")} />
      </Field>
      <Field label="Password" error={formState.errors.password?.message}>
        <PasswordInput autoComplete="current-password" {...register("password")} />
      </Field>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Controller
            control={control}
            name="remember"
            render={({ field }) => (
              <Checkbox id="remember" checked={field.value} onCheckedChange={(c) => field.onChange(c === true)} />
            )}
          />
          <Label htmlFor="remember" className="font-normal text-fg-secondary">
            Remember me
          </Label>
        </div>
        <Link href="/forgot-password" className="text-sm font-medium text-primary hover:underline">
          Forgot password?
        </Link>
      </div>
      <Button type="submit" size="lg" loading={login.isPending} className="mt-2 w-full">
        Log in
      </Button>
      <p className="text-center text-xs text-fg-muted">Demo: any email and password work (except “wrong-password”).</p>
    </form>
  );
}
