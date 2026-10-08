"use client";

import { GraduationCap, KeyRound, Plus, Presentation, SearchX } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { ClassroomCard } from "@/components/classroom/classroom-card";
import { PageHeader } from "@/components/shared/page-header";
import { CardGridSkeleton } from "@/components/shared/page-skeleton";
import { QueryState } from "@/components/shared/query-state";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useClassrooms } from "@/features/classroom/queries";
import { useCurrentUser } from "@/features/user/queries";
import { isVerifiedInstructor, type Classroom } from "@/types";
import { ClassroomFormDialog } from "./classroom-form-dialog";
import { CreatePermissionNotice } from "./create-permission-notice";

type TabValue = "teaching" | "enrolled";

function matches(classroom: Classroom, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [classroom.name, classroom.subject, classroom.instructorName, classroom.description]
    .join(" ")
    .toLowerCase()
    .includes(q);
}

export function ClassroomsView() {
  const { data: user } = useCurrentUser();
  const classrooms = useClassrooms();
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [tab, setTab] = useState<TabValue | null>(null);

  const canCreate = user ? isVerifiedInstructor(user) : false;
  const isPendingInstructor = user?.role === "INSTRUCTOR" && user.instructorStatus === "PENDING";
  const isInstructorRole = user?.role === "INSTRUCTOR";

  const { teaching, enrolled } = useMemo(() => {
    const list = classrooms.data ?? [];
    return {
      teaching: list.filter((c) => c.myRole === "INSTRUCTOR"),
      enrolled: list.filter((c) => c.myRole === "STUDENT"),
    };
  }, [classrooms.data]);

  // Default to the tab that has content: instructors see "Teaching" first when they teach anything.
  const showTeaching = isInstructorRole || teaching.length > 0;
  const activeTab: TabValue = showTeaching ? (tab ?? (teaching.length > 0 ? "teaching" : "enrolled")) : "enrolled";

  return (
    <>
      <PageHeader
        title="Classrooms"
        description="Courses you teach or are enrolled in, with lessons, materials and activities in one place."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/classroom/join">
                <KeyRound aria-hidden /> Join classroom
              </Link>
            </Button>
            {isInstructorRole && (
              <Button
                onClick={() => setCreateOpen(true)}
                disabled={!canCreate}
                aria-describedby={isPendingInstructor ? "create-permission-notice" : undefined}
              >
                <Plus aria-hidden /> Create classroom
              </Button>
            )}
          </>
        }
      />

      {user && <CreatePermissionNotice user={user} />}

      <QueryState
        query={classrooms}
        errorTitle="We couldn't load your classrooms."
        loading={
          <div className="flex flex-col gap-4">
            <CardGridSkeleton count={6} className="h-40" />
          </div>
        }
      >
        {() => (
          <Tabs value={activeTab} onValueChange={(v) => setTab(v as TabValue)}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <TabsList aria-label="Classroom groups" className="sm:w-auto sm:border-b-0">
                {showTeaching && (
                  <TabsTrigger value="teaching">
                    <Presentation aria-hidden /> Teaching
                    <span className="rounded-sm bg-surface-secondary px-1.5 text-xs tabular-nums">{teaching.length}</span>
                  </TabsTrigger>
                )}
                <TabsTrigger value="enrolled">
                  <GraduationCap aria-hidden /> Enrolled
                  <span className="rounded-sm bg-surface-secondary px-1.5 text-xs tabular-nums">{enrolled.length}</span>
                </TabsTrigger>
              </TabsList>
              <SearchInput
                value={search}
                onValueChange={setSearch}
                placeholder="Search classrooms"
                className="w-full sm:w-72"
              />
            </div>
            <TabsContent value="teaching">
              <ClassroomGrid
                classrooms={teaching}
                search={search}
                onClearSearch={() => setSearch("")}
                empty={
                  <EmptyState
                    icon={Presentation}
                    title="You aren't teaching any classrooms yet"
                    description={
                      canCreate
                        ? "Create a classroom to organize lessons and materials, then invite your students."
                        : "Verified instructors can create classrooms and invite students."
                    }
                    action={
                      canCreate ? (
                        <Button onClick={() => setCreateOpen(true)}>
                          <Plus aria-hidden /> Create classroom
                        </Button>
                      ) : undefined
                    }
                  />
                }
              />
            </TabsContent>
            <TabsContent value="enrolled">
              <ClassroomGrid
                classrooms={enrolled}
                search={search}
                onClearSearch={() => setSearch("")}
                empty={
                  <EmptyState
                    icon={GraduationCap}
                    title="You haven't joined any classrooms"
                    description="Ask your instructor for an invite code or link, then join to see lessons and materials."
                    action={
                      <Button asChild>
                        <Link href="/classroom/join">
                          <KeyRound aria-hidden /> Join with a code
                        </Link>
                      </Button>
                    }
                  />
                }
              />
            </TabsContent>
          </Tabs>
        )}
      </QueryState>

      {canCreate && <ClassroomFormDialog open={createOpen} onOpenChange={setCreateOpen} />}
    </>
  );
}

function ClassroomGrid({
  classrooms,
  search,
  onClearSearch,
  empty,
}: {
  classrooms: Classroom[];
  search: string;
  onClearSearch: () => void;
  empty: ReactNode;
}) {
  if (classrooms.length === 0) return <>{empty}</>;
  const filtered = classrooms.filter((c) => matches(c, search));
  if (filtered.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title="No classrooms match your search"
        description={`Nothing matches “${search.trim()}”. Try a different name, subject or instructor.`}
        action={
          <Button variant="outline" size="sm" onClick={onClearSearch}>
            Clear search
          </Button>
        }
      />
    );
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Classrooms">
      {filtered.map((classroom) => (
        <li key={classroom.id} className="flex [&>*]:w-full">
          <ClassroomCard classroom={classroom} />
        </li>
      ))}
    </ul>
  );
}
