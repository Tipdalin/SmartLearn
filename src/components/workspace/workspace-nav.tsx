"use client";

import {
  BookMarked,
  FileText,
  Layers,
  LayoutGrid,
  ListChecks,
  MessageSquare,
  Settings,
  StickyNote,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

interface WorkspaceNavItem {
  label: string;
  segment: string;
  icon: LucideIcon;
}

export const workspaceNavItems: WorkspaceNavItem[] = [
  { label: "Overview", segment: "", icon: LayoutGrid },
  { label: "Sources", segment: "sources", icon: FileText },
  { label: "AI Chat", segment: "chat", icon: MessageSquare },
  { label: "Notes", segment: "notes", icon: StickyNote },
  { label: "Summaries", segment: "summaries", icon: BookMarked },
  { label: "Quizzes", segment: "quizzes", icon: ListChecks },
  { label: "Flashcards", segment: "flashcards", icon: Layers },
  { label: "Settings", segment: "settings", icon: Settings },
];

function useActiveSegment(workspaceId: string) {
  const pathname = usePathname();
  const rest = pathname.replace(`/workspace/${workspaceId}`, "").split("/").filter(Boolean);
  return rest[0] ?? "";
}

/** Vertical contextual navigation shown beside workspace content on large screens. */
export function WorkspaceSidebarNav({ workspaceId }: { workspaceId: string }) {
  const active = useActiveSegment(workspaceId);
  return (
    <nav aria-label="Workspace" className="flex flex-col gap-0.5">
      {workspaceNavItems.map((item) => {
        const isActive = active === item.segment;
        return (
          <Link
            key={item.label}
            href={`/workspace/${workspaceId}${item.segment ? `/${item.segment}` : ""}`}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex h-9 items-center gap-3 rounded-md px-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isActive ? "bg-primary-soft text-primary-soft-foreground" : "text-fg-secondary hover:bg-surface-hover hover:text-fg",
            )}
          >
            <item.icon className={cn("size-4", isActive ? "text-primary" : "text-fg-muted")} aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Horizontally scrollable tab bar used on tablet and mobile. */
export function WorkspaceTabsNav({ workspaceId }: { workspaceId: string }) {
  const active = useActiveSegment(workspaceId);
  return (
    <nav aria-label="Workspace" className="-mb-px flex gap-1 overflow-x-auto [scrollbar-width:none] lg:hidden">
      {workspaceNavItems.map((item) => {
        const isActive = active === item.segment;
        return (
          <Link
            key={item.label}
            href={`/workspace/${workspaceId}${item.segment ? `/${item.segment}` : ""}`}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
              isActive ? "border-primary text-fg" : "border-transparent text-fg-muted hover:text-fg",
            )}
          >
            <item.icon className="size-4" aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
