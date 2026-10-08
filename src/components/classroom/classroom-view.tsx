"use client";

import { ArrowLeft, BookOpen, LayoutDashboard, SearchX, Users } from "lucide-react";
import Link from "next/link";
import { Suspense, useState } from "react";
import { PageContainer } from "@/components/shared/page-header";
import { ListSkeleton } from "@/components/shared/page-skeleton";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useClassroom } from "@/features/classroom/queries";
import { ApiError } from "@/lib/api/http";
import { ClassroomHeader } from "./classroom-header";
import { ClassroomOverview } from "./classroom-overview";
import { ClassroomSkeleton } from "./classroom-skeleton";
import { CourseTab } from "./course-tab";
import { MembersTab } from "./members-tab";

type TabValue = "course" | "members" | "overview";

export function ClassroomView({ classroomId }: { classroomId: string }) {
  const query = useClassroom(classroomId);
  const [tab, setTab] = useState<TabValue>("course");

  if (query.isPending) return <ClassroomSkeleton />;

  if (query.isError) {
    const notFound = query.error instanceof ApiError && (query.error.status === 404 || query.error.status === 403);
    return (
      <PageContainer>
        {notFound ? (
          <EmptyState
            icon={SearchX}
            title="Classroom not found"
            description="This classroom doesn't exist, was deleted, or you're no longer a member."
            action={
              <Button asChild variant="outline">
                <Link href="/classroom">
                  <ArrowLeft aria-hidden /> Back to classrooms
                </Link>
              </Button>
            }
          />
        ) : (
          <ErrorState
            title="We couldn't load this classroom."
            description={query.error.message}
            onRetry={() => query.refetch()}
          />
        )}
      </PageContainer>
    );
  }

  const classroom = query.data;

  return (
    <PageContainer className="flex flex-col gap-6">
      <ClassroomHeader classroom={classroom} />
      <Tabs value={tab} onValueChange={(v) => setTab(v as TabValue)}>
        <TabsList aria-label="Classroom sections">
          <TabsTrigger value="course">
            <BookOpen aria-hidden /> Course
          </TabsTrigger>
          <TabsTrigger value="members">
            <Users aria-hidden /> Members
            <span className="rounded-sm bg-surface-secondary px-1.5 text-xs tabular-nums">{classroom.members.length}</span>
          </TabsTrigger>
          <TabsTrigger value="overview">
            <LayoutDashboard aria-hidden /> Overview
          </TabsTrigger>
        </TabsList>
        <TabsContent value="course">
          <Suspense fallback={<ListSkeleton rows={5} className="h-10" />}>
            <CourseTab classroom={classroom} />
          </Suspense>
        </TabsContent>
        <TabsContent value="members">
          <MembersTab classroom={classroom} />
        </TabsContent>
        <TabsContent value="overview">
          <ClassroomOverview classroom={classroom} />
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}
