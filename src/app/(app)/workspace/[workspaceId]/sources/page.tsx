import type { Metadata } from "next";
import { Suspense } from "react";
import { CardGridSkeleton } from "@/components/shared/page-skeleton";
import { SourcesView } from "@/components/sources/sources-view";
import { WorkspacePage } from "@/components/workspace/workspace-page";

export const metadata: Metadata = { title: "Sources" };

export default function SourcesPage({ params }: PageProps<"/workspace/[workspaceId]/sources">) {
  return (
    <WorkspacePage>
      <Suspense fallback={<CardGridSkeleton />}>
        {params.then(({ workspaceId }) => (
          <SourcesView workspaceId={workspaceId} />
        ))}
      </Suspense>
    </WorkspacePage>
  );
}
