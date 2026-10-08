"use client";

import { RefreshCw } from "lucide-react";
import { useId, useState, useSyncExternalStore } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { CopyButton } from "@/components/shared/misc";
import { Button } from "@/components/ui/button";
import { inputBaseClass } from "@/components/ui/input";
import { useRegenerateInviteCode } from "@/features/classroom/queries";
import { cn } from "@/lib/utils/cn";
import type { ClassroomDetail } from "@/types";

const noopSubscribe = () => () => {};

/** Browser origin, read on the client only so server and first client render match (empty string on the server). */
function useOrigin() {
  return useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => "",
  );
}

export function InviteCodePanel({ classroom, className }: { classroom: Pick<ClassroomDetail, "id" | "inviteCode">; className?: string }) {
  const origin = useOrigin();
  const regenerate = useRegenerateInviteCode(classroom.id);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const id = useId();
  const link = origin ? `${origin}/classroom/join?code=${encodeURIComponent(classroom.inviteCode)}` : "";

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-col gap-1.5">
        <p className="text-sm font-medium text-fg" id={`${id}-code`}>
          Invite code
        </p>
        <div className="flex items-center gap-2">
          <output
            aria-labelledby={`${id}-code`}
            className="flex h-10 flex-1 items-center rounded-md border border-border bg-surface-secondary px-3 font-mono text-base font-semibold tracking-widest text-fg"
          >
            {classroom.inviteCode}
          </output>
          <CopyButton value={classroom.inviteCode} label="Copy code" variant="outline" size="md" successMessage="Invite code copied" />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-link`} className="text-sm font-medium text-fg">
          Invite link
        </label>
        <div className="flex items-center gap-2">
          <input
            id={`${id}-link`}
            readOnly
            value={link}
            placeholder="Preparing link…"
            onFocus={(e) => e.currentTarget.select()}
            className={cn(inputBaseClass, "h-10 min-w-0 flex-1 py-2 text-fg-secondary")}
          />
          <CopyButton
            value={link}
            label="Copy link"
            variant="outline"
            size="md"
            successMessage="Invite link copied"
            disabled={!link}
          />
        </div>
        <p className="text-xs text-fg-muted">Anyone with the code or link can preview and join this classroom.</p>
      </div>

      <div>
        <Button variant="ghost" size="sm" onClick={() => setConfirmOpen(true)} className="-ml-2">
          <RefreshCw aria-hidden /> Regenerate code
        </Button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Regenerate invite code?"
        description={
          <>
            The current code <span className="font-mono font-semibold text-fg">{classroom.inviteCode}</span> and any links
            using it will stop working immediately. Existing members are not affected.
          </>
        }
        confirmLabel="Regenerate"
        loading={regenerate.isPending}
        onConfirm={() => regenerate.mutate(undefined, { onSuccess: () => setConfirmOpen(false) })}
      />
    </div>
  );
}
