import type { Metadata } from "next";
import { Suspense } from "react";
import { CardGridSkeleton } from "@/components/shared/page-skeleton";
import { DecksView } from "@/components/learning/study-sets-view";
import { WorkspacePage } from "@/components/workspace/workspace-page";

export const metadata: Metadata = { title: "Flashcards" };

export default function Page({ params }: PageProps<"/workspace/[workspaceId]/flashcards">) {
  return (
    <WorkspacePage>
      <Suspense fallback={<CardGridSkeleton count={3} />}>
        {params.then(({ workspaceId }) => (
          <DecksView workspaceId={workspaceId} />
        ))}
      </Suspense>
    </WorkspacePage>
  );
}
