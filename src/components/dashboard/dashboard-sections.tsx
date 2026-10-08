"use client";

import {
  ArrowRight,
  BookOpen,
  Bot,
  Clock,
  Flame,
  FolderOpen,
  GraduationCap,
  Layers,
  ListChecks,
  MessageSquare,
  RotateCcw,
  Timer,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { ClassroomCard } from "@/components/classroom/classroom-card";
import { ListSkeleton, CardGridSkeleton } from "@/components/shared/page-skeleton";
import { QueryState } from "@/components/shared/query-state";
import { EmptyState } from "@/components/shared/states";
import { RelativeTime } from "@/components/shared/misc";
import { SourceCard } from "@/components/sources/source-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkspaceCard } from "@/components/workspace/workspace-card";
import { useConversations } from "@/features/ai-tutor/queries";
import { useClassrooms } from "@/features/classroom/queries";
import { useDashboardSummary } from "@/features/misc/queries";
import { useRecentSources } from "@/features/sources/queries";
import { useCurrentUser } from "@/features/user/queries";
import { useWorkspaces } from "@/features/workspace/queries";
import type { ContinueLearningItem, RecommendedActivity } from "@/types";

function SeeAll({ href, label }: { href: string; label: string }) {
  return (
    <Button asChild variant="ghost" size="sm" className="-mr-2 text-fg-muted">
      <Link href={href} aria-label={label}>
        View all <ArrowRight aria-hidden />
      </Link>
    </Button>
  );
}

export function Greeting() {
  const { data: user } = useCurrentUser();
  const firstName = user?.fullName.split(" ")[0];
  return (
    <div>
      {firstName ? (
        <h1 className="text-2xl font-semibold tracking-tight text-fg">Welcome back, {firstName}</h1>
      ) : (
        <Skeleton className="h-8 w-64" />
      )}
      <p className="mt-1 text-sm text-fg-muted">Pick up where you left off, or start something new.</p>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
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

export function StatsStrip() {
  const summary = useDashboardSummary();
  const workspaces = useWorkspaces();
  const classrooms = useClassrooms();

  if (summary.isPending) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-16.5" />
        ))}
      </div>
    );
  }
  if (summary.isError) return null;
  const hours = Math.floor(summary.data.studyMinutesThisWeek / 60);
  const minutes = summary.data.studyMinutesThisWeek % 60;

  return (
    <section aria-label="Your stats" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat icon={Flame} label="Day streak" value={`${summary.data.streakDays} days`} />
      <Stat icon={Timer} label="Studied this week" value={`${hours}h ${minutes}m`} />
      <Stat icon={FolderOpen} label="Workspaces" value={String(workspaces.data?.length ?? "–")} />
      <Stat icon={GraduationCap} label="Classrooms" value={String(classrooms.data?.length ?? "–")} />
    </section>
  );
}

const continueIcons: Record<ContinueLearningItem["kind"], LucideIcon> = {
  QUIZ: ListChecks,
  FLASHCARDS: Layers,
  LESSON: BookOpen,
  SOURCE: BookOpen,
};

export function ContinueLearning() {
  const summary = useDashboardSummary();
  return (
    <section aria-labelledby="continue-learning">
      <h2 id="continue-learning" className="mb-3 text-base font-semibold text-fg">
        Continue learning
      </h2>
      <QueryState
        query={summary}
        loading={<CardGridSkeleton count={3} className="h-28" />}
        isEmpty={(d) => d.continueLearning.length === 0}
        empty={<EmptyState compact icon={BookOpen} title="Nothing in progress" description="Start a quiz or flashcard deck to see it here." />}
      >
        {(data) => (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.continueLearning.map((item) => {
              const Icon = continueIcons[item.kind];
              return (
                <Card key={item.id} interactive className="relative flex flex-col gap-3 p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-fg-muted">
                    <Icon className="size-4 text-primary" aria-hidden />
                    {item.kind === "LESSON" ? "Lesson" : item.kind === "QUIZ" ? "Quiz" : "Flashcards"} · {item.context}
                  </div>
                  <Link
                    href={item.href}
                    className="line-clamp-2 text-sm font-semibold text-fg after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
                  >
                    {item.title}
                  </Link>
                  <div className="mt-auto flex items-center gap-3">
                    <Progress value={item.progress} className="h-1.5" label={`${item.title} progress`} />
                    <span className="text-xs font-medium tabular-nums text-fg-secondary">{item.progress}%</span>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </QueryState>
    </section>
  );
}

export function RecentWorkspaces() {
  const workspaces = useWorkspaces();
  return (
    <section aria-labelledby="recent-workspaces">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="recent-workspaces" className="text-base font-semibold text-fg">
          Recent workspaces
        </h2>
        <SeeAll href="/workspace" label="View all workspaces" />
      </div>
      <QueryState
        query={workspaces}
        loading={<CardGridSkeleton count={2} className="h-40" />}
        isEmpty={(d) => d.length === 0}
        empty={<EmptyState icon={FolderOpen} title="No workspaces yet." description="Create your first workspace to start organizing your learning." />}
      >
        {(data) => (
          <div className="grid gap-3 sm:grid-cols-2">
            {data.slice(0, 4).map((w) => (
              <WorkspaceCard key={w.id} workspace={w} />
            ))}
          </div>
        )}
      </QueryState>
    </section>
  );
}

export function RecentSources() {
  const sources = useRecentSources();
  return (
    <Card>
      <CardHeader title="Recent sources" />
      <CardContent className="px-3 pb-3">
        <QueryState
          query={sources}
          loading={<ListSkeleton rows={4} className="h-12" />}
          isEmpty={(d) => d.length === 0}
          empty={<p className="px-2 py-6 text-center text-sm text-fg-muted">No sources yet. Upload one to get started.</p>}
        >
          {(data) => (
            <ul className="flex flex-col">
              {data.map((s) => (
                <li key={s.id}>
                  <SourceCard source={s} variant="row" />
                </li>
              ))}
            </ul>
          )}
        </QueryState>
      </CardContent>
    </Card>
  );
}

export function JoinedClassrooms() {
  const classrooms = useClassrooms();
  return (
    <section aria-labelledby="joined-classrooms">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="joined-classrooms" className="text-base font-semibold text-fg">
          Classrooms
        </h2>
        <SeeAll href="/classroom" label="View all classrooms" />
      </div>
      <QueryState
        query={classrooms}
        loading={<CardGridSkeleton count={2} className="h-32" />}
        isEmpty={(d) => d.length === 0}
        empty={
          <EmptyState
            compact
            icon={GraduationCap}
            title="You haven't joined a classroom"
            description="Ask your instructor for an invite code."
            action={
              <Button asChild size="sm">
                <Link href="/classroom/join">Join classroom</Link>
              </Button>
            }
          />
        }
      >
        {(data) => (
          <div className="grid gap-3 sm:grid-cols-2">
            {data.slice(0, 2).map((c) => (
              <ClassroomCard key={c.id} classroom={c} compact />
            ))}
          </div>
        )}
      </QueryState>
    </section>
  );
}

const recommendationIcons: Record<RecommendedActivity["kind"], LucideIcon> = {
  QUIZ: ListChecks,
  FLASHCARDS: Layers,
  REVIEW: RotateCcw,
  LESSON: BookOpen,
};

export function RecommendedActivities() {
  const summary = useDashboardSummary();
  return (
    <Card>
      <CardHeader title="Recommended for you" description="Based on your recent activity" />
      <CardContent className="px-3 pb-3">
        <QueryState query={summary} loading={<ListSkeleton rows={3} className="h-14" />}>
          {(data) => (
            <ul className="flex flex-col">
              {data.recommended.map((r) => {
                const Icon = recommendationIcons[r.kind];
                return (
                  <li key={r.id}>
                    <Link
                      href={r.href}
                      className="flex gap-3 rounded-md px-2 py-2.5 transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-fg">{r.title}</span>
                        <span className="mt-0.5 block text-xs text-fg-muted">{r.reason}</span>
                      </span>
                      <Badge tone="neutral" className="self-start">
                        <Clock aria-hidden /> {r.estimatedMinutes}m
                      </Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </QueryState>
      </CardContent>
    </Card>
  );
}

export function RecentConversations() {
  const conversations = useConversations();
  return (
    <Card>
      <CardHeader title="Recent AI conversations" action={<SeeAll href="/tutor" label="Open AI Tutor" />} />
      <CardContent className="px-3 pb-3">
        <QueryState
          query={conversations}
          loading={<ListSkeleton rows={3} className="h-12" />}
          isEmpty={(d) => d.length === 0}
          empty={
            <div className="flex flex-col items-center gap-2 py-6 text-center">
              <Bot className="size-5 text-fg-muted" aria-hidden />
              <p className="text-sm text-fg-muted">No conversations yet.</p>
            </div>
          }
        >
          {(data) => (
            <ul className="flex flex-col">
              {data.slice(0, 4).map((c) => (
                <li key={c.id}>
                  <Link
                    href={c.workspaceId ? `/workspace/${c.workspaceId}/chat?c=${c.id}` : `/tutor?c=${c.id}`}
                    className="flex gap-3 rounded-md px-2 py-2 transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MessageSquare className="mt-0.5 size-4 shrink-0 text-fg-muted" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-fg">{c.title}</span>
                      <span className="block truncate text-xs text-fg-muted">
                        {c.workspaceName ?? "General"} · <RelativeTime date={c.updatedAt} />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </QueryState>
      </CardContent>
    </Card>
  );
}
