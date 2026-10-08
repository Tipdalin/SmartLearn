import { BookOpen, Users } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/primitives";
import { pluralize } from "@/lib/utils/format";
import type { Classroom } from "@/types";

export function ClassroomCard({ classroom, compact }: { classroom: Classroom; compact?: boolean }) {
  const isInstructor = classroom.myRole === "INSTRUCTOR";
  return (
    <Card interactive className="relative flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-primary">{classroom.subject}</p>
          <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold text-fg">
            <Link
              href={`/classroom/${classroom.id}`}
              className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
            >
              {classroom.name}
            </Link>
          </h3>
          {!compact && <p className="mt-1 line-clamp-2 text-sm text-fg-muted">{classroom.description}</p>}
        </div>
        <Badge tone={isInstructor ? "primary" : "neutral"}>{isInstructor ? "Instructor" : "Student"}</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fg-muted">
        <span>{classroom.instructorName}</span>
        <span className="inline-flex items-center gap-1">
          <Users className="size-3.5" aria-hidden /> {pluralize(classroom.memberCount, "member")}
        </span>
        <span className="inline-flex items-center gap-1">
          <BookOpen className="size-3.5" aria-hidden /> {pluralize(classroom.lessonCount, "lesson")}
        </span>
      </div>
      {classroom.myProgress !== null && (
        <div className="mt-auto flex items-center gap-3">
          <Progress value={classroom.myProgress} label={`${classroom.name} progress`} className="h-1.5" />
          <span className="text-xs font-medium tabular-nums text-fg-secondary">{classroom.myProgress}%</span>
        </div>
      )}
    </Card>
  );
}
