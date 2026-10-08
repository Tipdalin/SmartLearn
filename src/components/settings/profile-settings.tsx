"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { QueryState } from "@/components/shared/query-state";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { Avatar } from "@/components/ui/primitives";
import { useCurrentUser, useUpdateProfile } from "@/features/user/queries";
import { profileSchema, type ProfileValues } from "@/lib/validations/settings";
import type { User } from "@/types";
import { SettingsCard, SettingsSkeleton } from "./settings-shared";

const BIO_MAX = 280;

export function ProfileSettings() {
  const user = useCurrentUser();
  return (
    <QueryState query={user} loading={<SettingsSkeleton rows={4} />} errorTitle="Couldn't load your profile">
      {(data) => <ProfileForm key={data.id} user={data} />}
    </QueryState>
  );
}

function ProfileForm({ user }: { user: User }) {
  const update = useUpdateProfile();
  const { register, handleSubmit, control, reset, formState } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: user.fullName, institution: user.institution ?? "", bio: user.bio ?? "" },
  });
  const fullName = useWatch({ control, name: "fullName" });
  const bio = useWatch({ control, name: "bio" });

  const onSubmit = handleSubmit((values) =>
    update.mutate(values, {
      onSuccess: (saved) =>
        reset({ fullName: saved.fullName, institution: saved.institution ?? "", bio: saved.bio ?? "" }),
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <SettingsCard title="Public profile" description="Visible to classmates and instructors in shared classrooms.">
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-4">
            <Avatar name={fullName.trim() || user.fullName} src={user.avatarUrl} size="xl" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-fg">{fullName.trim() || user.fullName}</p>
              <p className="text-sm text-fg-muted">Your initials are used as your avatar.</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" required error={formState.errors.fullName?.message}>
              <Input autoComplete="name" {...register("fullName")} />
            </Field>
            <Field label="Institution" hint="School, university or organization" error={formState.errors.institution?.message}>
              <Input autoComplete="organization" {...register("institution")} />
            </Field>
          </div>
          <Field
            label="Bio"
            hint={`${bio.length}/${BIO_MAX} characters`}
            error={formState.errors.bio?.message}
          >
            <Textarea rows={4} placeholder="What are you studying? What are you interested in?" {...register("bio")} />
          </Field>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={!formState.isDirty || update.isPending}
              onClick={() => reset()}
            >
              Cancel
            </Button>
            <Button type="submit" loading={update.isPending} disabled={!formState.isDirty}>
              Save changes
            </Button>
          </div>
        </div>
      </SettingsCard>
    </form>
  );
}
