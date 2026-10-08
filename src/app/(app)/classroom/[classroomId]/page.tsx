import type { Metadata } from "next";
import { Suspense } from "react";
import { ClassroomSkeleton } from "@/components/classroom/classroom-skeleton";
import { ClassroomView } from "@/components/classroom/classroom-view";

export const metadata: Metadata = { title: "Classroom" };

export default function ClassroomPage({ params }: PageProps<"/classroom/[classroomId]">) {
  return (
    <Suspense fallback={<ClassroomSkeleton />}>
      {params.then(({ classroomId }) => (
        <ClassroomView classroomId={classroomId} />
      ))}
    </Suspense>
  );
}
