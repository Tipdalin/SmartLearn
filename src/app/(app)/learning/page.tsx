import type { Metadata } from "next";
import { Suspense } from "react";
import { LearningHubView } from "@/components/learning-hub/learning-hub-view";
import { PageContainer, PageHeader } from "@/components/shared/page-header";
import { ListSkeleton } from "@/components/shared/page-skeleton";

export const metadata: Metadata = { title: "Learning" };

export default function LearningPage() {
  return (
    <PageContainer className="flex flex-col gap-6">
      <PageHeader
        title="Learning"
        description="All of your quizzes and flashcard decks across every workspace."
      />
      <Suspense fallback={<ListSkeleton rows={5} className="h-18" />}>
        <LearningHubView />
      </Suspense>
    </PageContainer>
  );
}
