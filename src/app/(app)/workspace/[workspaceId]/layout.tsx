import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkspaceHeader, WorkspaceHeaderSkeleton } from "@/components/workspace/workspace-header";
import { WorkspaceSidebarNav } from "@/components/workspace/workspace-nav";

/**
 * Workspace shell: contextual sidebar (desktop) or tab bar (mobile) plus the
 * workspace header. Params are resolved inside Suspense so the frame prerenders.
 */
export default function WorkspaceLayout({ children, params }: LayoutProps<"/workspace/[workspaceId]">) {
  return (
    <div className="flex min-h-0 flex-1">
      <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-56 shrink-0 border-r border-border bg-surface px-3 py-4 lg:block">
        <p className="mb-2 px-2.5 text-xs font-medium text-fg-muted">Workspace</p>
        <Suspense fallback={<NavSkeleton />}>
          {params.then(({ workspaceId }) => (
            <WorkspaceSidebarNav workspaceId={workspaceId} />
          ))}
        </Suspense>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense fallback={<WorkspaceHeaderSkeleton />}>
          {params.then(({ workspaceId }) => (
            <WorkspaceHeader workspaceId={workspaceId} />
          ))}
        </Suspense>
        {children}
      </div>
    </div>
  );
}

function NavSkeleton() {
  return (
    <div className="flex flex-col gap-1">
      {Array.from({ length: 8 }, (_, i) => (
        <Skeleton key={i} className="h-9" />
      ))}
    </div>
  );
}
