import type { Metadata } from "next";
import { Suspense } from "react";
import { NotesView } from "@/components/notes/notes-view";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkspacePage } from "@/components/workspace/workspace-page";

export const metadata: Metadata = { title: "Notes" };

export default function NotesPage({ params }: PageProps<"/workspace/[workspaceId]/notes">) {
  return (
    <WorkspacePage className="max-w-7xl">
      <Suspense fallback={<Skeleton className="h-[calc(100dvh-14rem)]" />}>
        {params.then(({ workspaceId }) => (
          <NotesView workspaceId={workspaceId} />
        ))}
      </Suspense>
    </WorkspacePage>
  );
}
