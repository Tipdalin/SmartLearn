import type { Metadata } from "next";
import { Suspense } from "react";
import { JoinClassroomFlow, JoinClassroomSkeleton } from "@/components/classroom/join-classroom-flow";
import { PageContainer, PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Join classroom" };

export default function JoinClassroomPage() {
  return (
    <PageContainer className="flex max-w-2xl flex-col gap-6">
      <PageHeader
        title="Join a classroom"
        description="Enter the invite code or paste the invite link your instructor shared with you."
      />
      <Suspense fallback={<JoinClassroomSkeleton />}>
        <JoinClassroomFlow />
      </Suspense>
    </PageContainer>
  );
}
