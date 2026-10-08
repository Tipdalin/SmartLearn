"use client";

import { BookOpen, CircleCheck, FolderOpen, Layers, Users, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/primitives";
import type { ClassroomDetail } from "@/types";

function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string | number }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3.5">
      <span className="flex size-9 items-center justify-center rounded-md bg-surface-secondary text-fg-secondary">
        <Icon className="size-4.5" aria-hidden />
      </span>
      <div>
        <p className="text-lg leading-tight font-semibold tabular-nums text-fg">{value}</p>
        <p className="text-xs text-fg-muted">{label}</p>
      </div>
    </div>
  );
}

export function ClassroomOverview({ classroom }: { classroom: ClassroomDetail }) {
  const lessons = classroom.chapters.flatMap((ch) => ch.lessons);
  const materials = lessons.reduce((sum, l) => sum + l.materials.length, 0);
  const activities = lessons.flatMap((l) => l.activities);
  const completed = activities.filter((a) => a.completed).length;
  const isStudent = classroom.myRole === "STUDENT";
  const progress = classroom.myProgress ?? (activities.length ? Math.round((completed / activities.length) * 100) : 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Layers} label="Chapters" value={classroom.chapters.length} />
        <Stat icon={BookOpen} label="Lessons" value={lessons.length} />
        <Stat icon={FolderOpen} label="Materials" value={materials} />
        <Stat icon={Users} label="Members" value={classroom.members.length} />
      </div>
      {isStudent && (
        <Card>
          <CardHeader title="Your progress" description="Based on completed lesson activities." />
          <CardContent className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <Progress value={progress} label="Classroom progress" />
              <span className="text-sm font-semibold tabular-nums text-fg">{progress}%</span>
            </div>
            <p className="inline-flex items-center gap-1.5 text-sm text-fg-muted">
              <CircleCheck className="size-4 text-success" aria-hidden />
              {completed} of {activities.length} activities completed
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
