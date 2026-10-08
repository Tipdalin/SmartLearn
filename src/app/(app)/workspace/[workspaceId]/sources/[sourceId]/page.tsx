import type { Metadata } from "next";
import { Suspense } from "react";
import { SourceDetailSkeleton, SourceDetailView } from "@/components/sources/source-detail-view";
import { WorkspacePage } from "@/components/workspace/workspace-page";

export const metadata: Metadata = { title: "Source" };

export default function SourceDetailPage({ params }: PageProps<"/workspace/[workspaceId]/sources/[sourceId]">) {
  return (
    <WorkspacePage>
      <Suspense fallback={<SourceDetailSkeleton />}>
        {params.then(({ workspaceId, sourceId }) => (
          <SourceDetailView workspaceId={workspaceId} sourceId={sourceId} />
        ))}
      </Suspense>
    </WorkspacePage>
  );
}
