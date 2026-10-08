"use client";

import { Star } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Avatar } from "@/components/ui/primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkspaceDot } from "@/components/workspace/workspace-color";
import { useCurrentUser } from "@/features/user/queries";
import { useWorkspaces } from "@/features/workspace/queries";
import { cn } from "@/lib/utils/cn";
import { Logo } from "./logo";
import { isInsideWorkspace, primaryNav, secondaryNav } from "./nav-config";
import { NavLinks } from "./nav-links";

function FavoriteWorkspaces({ onNavigate }: { onNavigate?: () => void }) {
  const { data } = useWorkspaces();
  const pathname = usePathname();
  const favorites = data?.filter((w) => w.isFavorite) ?? [];
  if (favorites.length === 0) return null;

  return (
    <div className="mt-6">
      <h2 className="mb-1.5 flex items-center gap-1.5 px-2.5 text-xs font-medium text-fg-muted">
        <Star className="size-3" aria-hidden />
        Favorites
      </h2>
      <ul className="flex flex-col gap-0.5">
        {favorites.map((w) => {
          const active = pathname.startsWith(`/workspace/${w.id}`);
          return (
            <li key={w.id}>
              <Link
                href={`/workspace/${w.id}`}
                onNavigate={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "bg-surface-hover text-fg" : "text-fg-secondary hover:bg-surface-hover hover:text-fg",
                )}
              >
                <WorkspaceDot color={w.color} />
                <span className="truncate">{w.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SidebarUser({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const { data: user } = useCurrentUser();
  if (!user) return <Skeleton className={cn("h-10", collapsed ? "mx-auto w-9 rounded-full" : "w-full")} />;

  return (
    <Link
      href="/settings/profile"
      onNavigate={onNavigate}
      aria-label={collapsed ? `Profile: ${user.fullName}` : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-md p-1.5 transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        collapsed && "justify-center",
      )}
    >
      <Avatar name={user.fullName} src={user.avatarUrl} size="sm" />
      {!collapsed && (
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-fg">{user.fullName}</span>
          <span className="block truncate text-xs text-fg-muted">
            {user.role === "INSTRUCTOR" ? "Instructor" : "Student"}
          </span>
        </span>
      )}
    </Link>
  );
}

/** Navigation body shared by the desktop sidebar and the mobile drawer. */
export function SidebarContent({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
        <NavLinks items={primaryNav} collapsed={collapsed} onNavigate={onNavigate} />
        {!collapsed && (
          <Suspense fallback={null}>
            <FavoriteWorkspaces onNavigate={onNavigate} />
          </Suspense>
        )}
      </nav>
      <div className="flex flex-col gap-2 border-t border-border px-3 py-3">
        <NavLinks items={secondaryNav} collapsed={collapsed} onNavigate={onNavigate} />
        <Suspense fallback={<Skeleton className="h-10 w-full" />}>
          <SidebarUser collapsed={collapsed} onNavigate={onNavigate} />
        </Suspense>
      </div>
    </div>
  );
}

/**
 * Desktop/tablet sidebar. Full width on large screens, an icon rail on
 * tablets and inside a workspace (which shows its own contextual nav).
 */
export function AppSidebar() {
  const pathname = usePathname();
  const forceRail = isInsideWorkspace(pathname);

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-border bg-surface md:flex",
        forceRail ? "w-16" : "w-16 lg:w-60",
      )}
    >
      <div className={cn("flex h-14 items-center border-b border-border px-4", forceRail ? "justify-center px-0" : "max-lg:justify-center max-lg:px-0")}>
        <Logo collapsed={forceRail} className={forceRail ? undefined : "max-lg:[&>span:last-child]:hidden"} />
      </div>
      {/* Rail on tablet, full on desktop (unless forced). */}
      <div className={cn("min-h-0 flex-1", forceRail ? "flex" : "flex lg:hidden")}>
        <SidebarContent collapsed />
      </div>
      {!forceRail && (
        <div className="hidden min-h-0 flex-1 lg:flex">
          <SidebarContent />
        </div>
      )}
    </aside>
  );
}

export function AppSidebarSkeleton() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-16 shrink-0 border-r border-border bg-surface md:block lg:w-60">
      <div className="flex h-14 items-center border-b border-border px-4">
        <Skeleton className="size-8" />
      </div>
      <div className="flex flex-col gap-2 p-3">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-9" />
        ))}
      </div>
    </aside>
  );
}
