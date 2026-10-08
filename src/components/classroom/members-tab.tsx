"use client";

import { UserMinus, UserPlus, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar } from "@/components/ui/primitives";
import { useRemoveMember } from "@/features/classroom/queries";
import { formatDate, pluralize } from "@/lib/utils/format";
import type { ClassroomDetail, ClassroomMember } from "@/types";
import { InviteCodePanel } from "./invite-code-panel";
import { InviteDialog } from "./invite-dialog";

export function MembersTab({ classroom }: { classroom: ClassroomDetail }) {
  const isInstructor = classroom.myRole === "INSTRUCTOR";
  const [search, setSearch] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [removing, setRemoving] = useState<ClassroomMember | null>(null);
  const remove = useRemoveMember(classroom.id);

  const members = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...classroom.members]
      .sort((a, b) => (a.role === b.role ? a.fullName.localeCompare(b.fullName) : a.role === "INSTRUCTOR" ? -1 : 1))
      .filter((m) => !q || `${m.fullName} ${m.email}`.toLowerCase().includes(q));
  }, [classroom.members, search]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <section aria-labelledby="members-heading" className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="members-heading" className="text-base font-semibold text-fg">
            {pluralize(classroom.members.length, "member")}
          </h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchInput value={search} onValueChange={setSearch} placeholder="Search members" className="sm:w-64" />
            {isInstructor && (
              <Button onClick={() => setInviteOpen(true)}>
                <UserPlus aria-hidden /> Invite students
              </Button>
            )}
          </div>
        </div>

        {members.length === 0 ? (
          <EmptyState
            icon={Users}
            compact
            title={search ? "No members match your search" : "No members yet"}
            description={search ? "Try a different name or email." : "Invite students to get started."}
          />
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {members.map((member) => (
              <MemberRow
                key={member.userId}
                member={member}
                canRemove={isInstructor && member.role === "STUDENT"}
                onRemove={() => setRemoving(member)}
              />
            ))}
          </ul>
        )}
      </section>

      {isInstructor && (
        <Card className="h-fit">
          <CardHeader title="Invite with a code" description="Share the code or link with your students." />
          <CardContent>
            <InviteCodePanel classroom={classroom} />
          </CardContent>
        </Card>
      )}

      {isInstructor && (
        <>
          <InviteDialog open={inviteOpen} onOpenChange={setInviteOpen} classroom={classroom} />
          <ConfirmDialog
            open={removing !== null}
            onOpenChange={(open) => !open && setRemoving(null)}
            title="Remove student?"
            description={
              <>
                <strong className="font-semibold text-fg">{removing?.fullName}</strong> will lose access to this classroom.
                They can rejoin with a valid invite code.
              </>
            }
            confirmLabel="Remove"
            destructive
            loading={remove.isPending}
            onConfirm={() => removing && remove.mutate(removing.userId, { onSuccess: () => setRemoving(null) })}
          />
        </>
      )}
    </div>
  );
}

function MemberRow({ member, canRemove, onRemove }: { member: ClassroomMember; canRemove: boolean; onRemove: () => void }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <Avatar name={member.fullName} src={member.avatarUrl} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <p className="truncate text-sm font-medium text-fg">{member.fullName}</p>
          <Badge tone={member.role === "INSTRUCTOR" ? "primary" : "neutral"}>
            {member.role === "INSTRUCTOR" ? "Instructor" : "Student"}
          </Badge>
        </div>
        <p className="truncate text-xs text-fg-muted">{member.email}</p>
      </div>
      <p className="hidden shrink-0 text-xs text-fg-muted sm:block">
        Joined <time dateTime={member.joinedAt}>{formatDate(member.joinedAt)}</time>
      </p>
      {canRemove && (
        <Button variant="ghost" size="icon-sm" onClick={onRemove} aria-label={`Remove ${member.fullName}`}>
          <UserMinus aria-hidden />
        </Button>
      )}
    </li>
  );
}
