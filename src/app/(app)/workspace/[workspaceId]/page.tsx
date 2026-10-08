import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { WorkspaceOverview } from "@/components/workspace/workspace-overview";
import { WorkspacePage } from "@/components/workspace/workspace-page";

export const metadata: Metadata = { title: "Workspace" };

export default function WorkspaceOverviewPage({ params }: PageProps<"/workspace/[workspaceId]">) {
  return (
    <WorkspacePage>
      <Suspense fallback={<PageSkeleton />}>
        {params.then(({ workspaceId }) => (
          <WorkspaceOverview workspaceId={workspaceId} />
        ))}
      </Suspense>
    </WorkspacePage>
  );
}
