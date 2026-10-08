import type { Metadata } from "next";
import { Suspense } from "react";
import { SummariesView } from "@/components/ai/summaries-view";
import { ListSkeleton } from "@/components/shared/page-skeleton";
import { WorkspacePage } from "@/components/workspace/workspace-page";

export const metadata: Metadata = { title: "Summaries" };

export default function SummariesPage({ params }: PageProps<"/workspace/[workspaceId]/summaries">) {
  return (
    <WorkspacePage>
      <Suspense fallback={<ListSkeleton rows={4} className="h-20" />}>
        {params.then(({ workspaceId }) => (
          <SummariesView workspaceId={workspaceId} />
        ))}
      </Suspense>
    </WorkspacePage>
  );
}
