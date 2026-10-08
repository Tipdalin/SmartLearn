"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/input";
import { Separator } from "@/components/ui/primitives";
import { useInviteStudents } from "@/features/classroom/queries";
import { inviteSchema, type InviteValues } from "@/lib/validations/classroom";
import type { ClassroomDetail } from "@/types";
import { InviteCodePanel } from "./invite-code-panel";

function parseEmails(value: string) {
  return [...new Set(value.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))];
}

interface InviteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classroom: Pick<ClassroomDetail, "id" | "name" | "inviteCode">;
}

export function InviteDialog({ open, onOpenChange, classroom }: InviteDialogProps) {
  const invite = useInviteStudents(classroom.id);
  const { register, handleSubmit, reset, formState } = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { emails: "" },
  });

  useEffect(() => {
    if (open) reset({ emails: "" });
  }, [open, reset]);

  const onSubmit = handleSubmit((values) =>
    invite.mutate(parseEmails(values.emails), { onSuccess: () => onOpenChange(false) }),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-col">
          <DialogHeader
            title="Invite students"
            description={`Send email invitations to ${classroom.name}, or share the code or link below.`}
          />
          <DialogBody className="flex flex-col gap-5">
            <Field
              label="Email addresses"
              required
              error={formState.errors.emails?.message}
              hint="Separate multiple emails with commas, spaces or new lines"
            >
              <Textarea rows={3} placeholder="student@example.edu, another@example.edu" autoFocus {...register("emails")} />
            </Field>
            <div className="flex items-center gap-3 text-xs text-fg-muted">
              <Separator className="flex-1" />
              or share
              <Separator className="flex-1" />
            </div>
            <InviteCodePanel classroom={classroom} />
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Done
            </Button>
            <Button type="submit" loading={invite.isPending}>
              <Send aria-hidden /> Send invitations
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
