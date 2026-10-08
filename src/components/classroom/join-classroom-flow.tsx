"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, BookOpen, KeyRound, SearchX, User, Users } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ErrorState } from "@/components/shared/states";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useClassroomPreview, useJoinClassroom } from "@/features/classroom/queries";
import { ApiError } from "@/lib/api/http";
import { pluralize } from "@/lib/utils/format";
import { joinCodeSchema, type JoinCodeInput, type JoinCodeValues } from "@/lib/validations/classroom";
import type { ClassroomPreview } from "@/types";
import { JoinSteps } from "./join-steps";

function parseCode(raw: string | null) {
  if (!raw) return null;
  const result = joinCodeSchema.safeParse({ code: raw });
  return result.success ? result.data.code : null;
}

export function JoinClassroomSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-6">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

export function JoinClassroomFlow() {
  const searchParams = useSearchParams();
  const initialRaw = searchParams.get("code") ?? "";
  // An invitation link (`?code=XXX`) skips straight to the preview when the code is well-formed.
  const [code, setCode] = useState<string | null>(() => parseCode(initialRaw));
  const join = useJoinClassroom();

  const step = join.isPending || join.isSuccess ? 3 : code ? 2 : 1;

  return (
    <div className="flex flex-col gap-6">
      <JoinSteps current={step} />
      {code ? (
        <PreviewStep
          code={code}
          joining={join.isPending || join.isSuccess}
          onJoin={() => join.mutate(code)}
          onBack={() => setCode(null)}
        />
      ) : (
        <CodeStep defaultValue={initialRaw} onSubmit={setCode} />
      )}
    </div>
  );
}

function CodeStep({ defaultValue, onSubmit }: { defaultValue: string; onSubmit: (code: string) => void }) {
  const { register, handleSubmit, formState } = useForm<JoinCodeInput, unknown, JoinCodeValues>({
    resolver: zodResolver(joinCodeSchema),
    defaultValues: { code: defaultValue },
  });

  return (
    <Card className="p-5 sm:p-6">
      <form noValidate onSubmit={handleSubmit((values) => onSubmit(values.code))} className="flex flex-col gap-4">
        <Field
          label="Invite code or link"
          required
          error={formState.errors.code?.message}
          hint="Codes look like ABC-1234. You can also paste the full invite link."
        >
          <Input
            placeholder="e.g. K8S-4WRK"
            autoFocus
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="font-mono tracking-wide"
            {...register("code")}
          />
        </Field>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
          <Button asChild variant="ghost">
            <Link href="/classroom">
              <ArrowLeft aria-hidden /> Back to classrooms
            </Link>
          </Button>
          <Button type="submit">
            Find classroom <ArrowRight aria-hidden />
          </Button>
        </div>
      </form>
    </Card>
  );
}

function PreviewStep({
  code,
  joining,
  onJoin,
  onBack,
}: {
  code: string;
  joining: boolean;
  onJoin: () => void;
  onBack: () => void;
}) {
  const preview = useClassroomPreview(code);

  if (preview.isPending) {
    return (
      <Card className="flex flex-col gap-4 p-5 sm:p-6" role="status" aria-label="Looking up classroom">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-10 w-40 self-end" />
      </Card>
    );
  }

  if (preview.isError) {
    if (preview.error instanceof ApiError && preview.error.status === 404) {
      return (
        <Card className="flex flex-col items-center gap-3 px-6 py-10 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-warning-soft text-warning-foreground">
            <SearchX className="size-5" aria-hidden />
          </span>
          <div role="alert">
            <h2 className="text-sm font-semibold text-fg">No classroom found for {code}</h2>
            <p className="mt-1 max-w-sm text-sm text-fg-muted">
              The code may be mistyped, or your instructor may have generated a new one. Check with them and try again.
            </p>
          </div>
          <Button variant="outline" onClick={onBack}>
            <KeyRound aria-hidden /> Try another code
          </Button>
        </Card>
      );
    }
    return (
      <div className="flex flex-col gap-3">
        <ErrorState
          title="We couldn't look up that code."
          description={preview.error.message}
          onRetry={() => preview.refetch()}
        />
        <Button variant="ghost" className="self-start" onClick={onBack}>
          <ArrowLeft aria-hidden /> Use a different code
        </Button>
      </div>
    );
  }

  return <PreviewCard preview={preview.data} code={code} joining={joining} onJoin={onJoin} onBack={onBack} />;
}

function PreviewCard({
  preview,
  code,
  joining,
  onJoin,
  onBack,
}: {
  preview: ClassroomPreview;
  code: string;
  joining: boolean;
  onJoin: () => void;
  onBack: () => void;
}) {
  return (
    <Card className="flex flex-col gap-5 p-5 sm:p-6">
      <div>
        <p className="text-xs font-medium text-primary">{preview.subject}</p>
        <h2 className="mt-0.5 text-lg font-semibold text-fg text-balance">{preview.name}</h2>
        {preview.description && <p className="mt-1.5 text-sm text-fg-secondary">{preview.description}</p>}
      </div>
      <dl className="grid gap-3 rounded-md bg-surface-secondary p-3.5 text-sm sm:grid-cols-3">
        <PreviewStat icon={User} label="Instructor" value={preview.instructorName} />
        <PreviewStat icon={Users} label="Members" value={pluralize(preview.memberCount, "member")} />
        <PreviewStat icon={BookOpen} label="Lessons" value={pluralize(preview.lessonCount, "lesson")} />
      </dl>

      {preview.alreadyMember && (
        <Alert tone="success" title="You're already a member">
          You joined this classroom earlier, so there&apos;s nothing else to do.
        </Alert>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" onClick={onBack} disabled={joining}>
          <ArrowLeft aria-hidden /> Use a different code
        </Button>
        {preview.alreadyMember ? (
          <Button asChild>
            <Link href={`/classroom/${preview.id}`}>
              Go to classroom <ArrowRight aria-hidden />
            </Link>
          </Button>
        ) : (
          <Button onClick={onJoin} loading={joining}>
            Join classroom
          </Button>
        )}
      </div>
      <p className="text-xs text-fg-muted">
        Invite code <span className="font-mono font-medium text-fg-secondary">{code}</span>
      </p>
    </Card>
  );
}

function PreviewStat({ icon: Icon, label, value }: { icon: typeof User; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <Icon className="size-4 shrink-0 text-fg-muted" aria-hidden />
      <div className="min-w-0">
        <dt className="text-xs text-fg-muted">{label}</dt>
        <dd className="truncate font-medium text-fg">{value}</dd>
      </div>
    </div>
  );
}
