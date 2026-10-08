"use client";

import { BookOpen, CalendarClock, CircleCheck, Layers, ListChecks, ListTodo, MessageSquare, TriangleAlert, type LucideIcon } from "lucide-react";
import { useId, useState } from "react";
import { EmptyState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/primitives";
import { useSetActivityCompleted } from "@/features/classroom/queries";
import { cn } from "@/lib/utils/cn";
import { formatDateTime } from "@/lib/utils/format";
import type { ActivityType, LearningActivity } from "@/types";

const TYPE_META: Record<ActivityType, { label: string; icon: LucideIcon }> = {
  QUIZ: { label: "Quiz", icon: ListChecks },
  FLASHCARDS: { label: "Flashcards", icon: Layers },
  READING: { label: "Reading", icon: BookOpen },
  DISCUSSION: { label: "Discussion", icon: MessageSquare },
};

interface ActivityListProps {
  activities: LearningActivity[];
  classroomId: string;
  isInstructor: boolean;
}

export function ActivityList({ activities, classroomId, isInstructor }: ActivityListProps) {
  const setCompleted = useSetActivityCompleted(classroomId);
  // Captured once per mount so render stays pure; good enough for due-date badges.
  const [now] = useState(() => Date.now());
  const headingId = useId();
  const done = activities.filter((a) => a.completed).length;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h3 id={headingId} className="text-sm font-semibold text-fg">
          Activities
        </h3>
        {!isInstructor && activities.length > 0 && (
          <p className="text-xs text-fg-muted tabular-nums">
            {done} of {activities.length} completed
          </p>
        )}
      </div>
      {activities.length === 0 ? (
        <EmptyState compact icon={ListTodo} title="No activities for this lesson" />
      ) : (
        <ul className="flex flex-col gap-2">
          {activities.map((activity) => (
            <ActivityItem
              key={activity.id}
              activity={activity}
              now={now}
              interactive={!isInstructor}
              onToggle={(completed) => setCompleted.mutate({ activityId: activity.id, completed })}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function ActivityItem({
  activity,
  now,
  interactive,
  onToggle,
}: {
  activity: LearningActivity;
  now: number;
  interactive: boolean;
  onToggle: (completed: boolean) => void;
}) {
  const id = useId();
  const meta = TYPE_META[activity.type];
  const Icon = meta.icon;
  const overdue = !activity.completed && activity.dueAt !== null && new Date(activity.dueAt).getTime() < now;

  return (
    <li className="flex items-start gap-3 rounded-md border border-border bg-surface p-3">
      {interactive ? (
        <Checkbox
          id={id}
          checked={activity.completed}
          onCheckedChange={(checked) => onToggle(checked === true)}
          className="mt-0.5"
          aria-describedby={`${id}-meta`}
        />
      ) : (
        <Icon className="mt-0.5 size-4 shrink-0 text-fg-muted" aria-hidden />
      )}
      <div className="min-w-0 flex-1">
        {interactive ? (
          <label
            htmlFor={id}
            className={cn("cursor-pointer text-sm font-medium text-fg", activity.completed && "text-fg-muted line-through")}
          >
            {activity.title}
          </label>
        ) : (
          <p className="text-sm font-medium text-fg">{activity.title}</p>
        )}
        <div id={`${id}-meta`} className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-muted">
          <span className="inline-flex items-center gap-1">
            {interactive && <Icon className="size-3.5" aria-hidden />}
            {meta.label}
          </span>
          {activity.dueAt ? (
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="size-3.5" aria-hidden />
              Due <time dateTime={activity.dueAt}>{formatDateTime(activity.dueAt)}</time>
            </span>
          ) : (
            <span>No due date</span>
          )}
        </div>
      </div>
      {activity.completed ? (
        <Badge tone="success" className="shrink-0">
          <CircleCheck aria-hidden /> Done
        </Badge>
      ) : overdue ? (
        <Badge tone="danger" className="shrink-0">
          <TriangleAlert aria-hidden /> Overdue
        </Badge>
      ) : null}
    </li>
  );
}
