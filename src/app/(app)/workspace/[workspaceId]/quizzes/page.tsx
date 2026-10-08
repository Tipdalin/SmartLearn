import type { Metadata } from "next";
import { Suspense } from "react";
import { CardGridSkeleton } from "@/components/shared/page-skeleton";
import { QuizzesView } from "@/components/learning/study-sets-view";
import { WorkspacePage } from "@/components/workspace/workspace-page";

export const metadata: Metadata = { title: "Quizzes" };

export default function Page({ params }: PageProps<"/workspace/[workspaceId]/quizzes">) {
  return (
    <WorkspacePage>
      <Suspense fallback={<CardGridSkeleton count={3} />}>
        {params.then(({ workspaceId }) => (
          <QuizzesView workspaceId={workspaceId} />
        ))}
      </Suspense>
    </WorkspacePage>
  );
}
