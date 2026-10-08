import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkspacePage } from "@/components/workspace/workspace-page";
import { WorkspaceSettings } from "@/components/workspace/workspace-settings";

export const metadata: Metadata = { title: "Workspace settings" };

export default function WorkspaceSettingsPage({ params }: PageProps<"/workspace/[workspaceId]/settings">) {
  return (
    <WorkspacePage>
      <h2 className="mb-5 text-lg font-semibold text-fg">Settings</h2>
      <Suspense fallback={<Skeleton className="h-96 max-w-2xl" />}>
        {params.then(({ workspaceId }) => (
          <WorkspaceSettings workspaceId={workspaceId} />
        ))}
      </Suspense>
    </WorkspacePage>
  );
}
