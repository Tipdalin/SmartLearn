"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Drawer built on Dialog — slides in from an edge. Used for mobile navigation and side panels. */
export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

const sheetVariants = cva(
  "fixed z-50 flex flex-col bg-surface text-fg shadow-xl focus:outline-none",
  {
    variants: {
      side: {
        left: "inset-y-0 left-0 h-full w-[85vw] max-w-xs border-r border-border animate-slide-in-left",
        right: "inset-y-0 right-0 h-full w-[90vw] max-w-md border-l border-border animate-slide-in-right",
        bottom: "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-xl border-t border-border animate-slide-in-bottom",
      },
    },
    defaultVariants: { side: "right" },
  },
);

interface SheetContentProps
  extends Omit<ComponentProps<typeof DialogPrimitive.Content>, "title">,
    VariantProps<typeof sheetVariants> {
  title: ReactNode;
  description?: ReactNode;
  /** Hide the visual header (title stays available to screen readers). */
  hideHeader?: boolean;
}

export function SheetContent({ className, children, side, title, description, hideHeader, ...props }: SheetContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-overlay animate-fade-in" />
      <DialogPrimitive.Content className={cn(sheetVariants({ side }), className)} {...props}>
        <div className={cn("flex items-start justify-between gap-4 border-b border-border px-4 py-3.5", hideHeader && "sr-only")}>
          <div className="flex flex-col gap-0.5">
            <DialogPrimitive.Title className="text-base font-semibold">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Description className={cn("text-sm text-fg-muted", !description && "sr-only")}>
              {description ?? title}
            </DialogPrimitive.Description>
          </div>
          <DialogPrimitive.Close
            className="rounded-md p-1.5 text-fg-muted hover:bg-surface-hover hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Close"
          >
            <X className="size-4" />
          </DialogPrimitive.Close>
        </div>
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
