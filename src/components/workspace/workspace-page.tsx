import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Padding wrapper for pages rendered inside the workspace shell. */
export function WorkspacePage({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8", className)}>{children}</div>;
}
