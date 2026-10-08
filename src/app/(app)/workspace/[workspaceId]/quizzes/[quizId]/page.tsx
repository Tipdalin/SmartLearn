import type { Metadata } from "next";
import { Suspense } from "react";
import { QuizPlayer } from "@/components/learning/quiz-player";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkspacePage } from "@/components/workspace/workspace-page";

export const metadata: Metadata = { title: "Quiz" };

export default function Page({ params }: PageProps<"/workspace/[workspaceId]/quizzes/[quizId]">) {
  return (
    <WorkspacePage>
      <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-2xl" />}>
        {params.then(({ workspaceId, quizId }) => (
          <QuizPlayer workspaceId={workspaceId} quizId={quizId} />
        ))}
      </Suspense>
    </WorkspacePage>
  );
}
