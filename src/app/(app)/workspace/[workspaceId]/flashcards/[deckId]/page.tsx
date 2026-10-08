import type { Metadata } from "next";
import { Suspense } from "react";
import { FlashcardPlayer } from "@/components/learning/flashcard-player";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkspacePage } from "@/components/workspace/workspace-page";

export const metadata: Metadata = { title: "Flashcards" };

export default function Page({ params }: PageProps<"/workspace/[workspaceId]/flashcards/[deckId]">) {
  return (
    <WorkspacePage>
      <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-2xl" />}>
        {params.then(({ workspaceId, deckId }) => (
          <FlashcardPlayer workspaceId={workspaceId} deckId={deckId} />
        ))}
      </Suspense>
    </WorkspacePage>
  );
}
