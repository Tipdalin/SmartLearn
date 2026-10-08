import type { WorkspaceColor } from "@/types";
import { cn } from "@/lib/utils/cn";

/**
 * Workspace accent colors. These are the only non-brand hues in the UI and are
 * used purely as identity markers (always paired with the workspace name).
 */
export const workspaceColorClasses: Record<WorkspaceColor, { dot: string; soft: string; label: string }> = {
  indigo: { dot: "bg-primary-500", soft: "bg-primary-soft text-primary-soft-foreground", label: "Indigo" },
  sky: { dot: "bg-sky-500", soft: "bg-sky-500/12 text-sky-700 dark:text-sky-300", label: "Sky" },
  emerald: { dot: "bg-emerald-500", soft: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300", label: "Emerald" },
  amber: { dot: "bg-amber-500", soft: "bg-amber-500/14 text-amber-800 dark:text-amber-300", label: "Amber" },
  rose: { dot: "bg-rose-500", soft: "bg-rose-500/12 text-rose-700 dark:text-rose-300", label: "Rose" },
  violet: { dot: "bg-violet-500", soft: "bg-violet-500/12 text-violet-700 dark:text-violet-300", label: "Violet" },
};

export function WorkspaceDot({ color, className }: { color: WorkspaceColor; className?: string }) {
  return <span aria-hidden className={cn("size-2 shrink-0 rounded-full", workspaceColorClasses[color].dot, className)} />;
}

export function WorkspaceMonogram({ name, color, className }: { name: string; color: WorkspaceColor; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-md text-sm font-semibold",
        workspaceColorClasses[color].soft,
        className,
      )}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
