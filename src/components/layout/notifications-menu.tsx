"use client";

import {
  Bell,
  CheckCheck,
  CircleAlert,
  CircleCheck,
  FileText,
  GraduationCap,
  Info,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { RelativeTime } from "@/components/shared/misc";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from "@/features/misc/queries";
import { cn } from "@/lib/utils/cn";
import type { AppNotification, NotificationKind } from "@/types";

export const notificationIcons: Record<NotificationKind, { icon: LucideIcon; className: string }> = {
  SOURCE_READY: { icon: CircleCheck, className: "bg-success-soft text-success" },
  SOURCE_FAILED: { icon: CircleAlert, className: "bg-danger-soft text-danger" },
  CLASSROOM_MATERIAL: { icon: FileText, className: "bg-info-soft text-info" },
  CLASSROOM_ACTIVITY: { icon: GraduationCap, className: "bg-primary-soft text-primary" },
  GENERATION_COMPLETE: { icon: Sparkles, className: "bg-primary-soft text-primary" },
  SYSTEM: { icon: Info, className: "bg-surface-secondary text-fg-muted" },
};

export function NotificationRow({ notification }: { notification: AppNotification }) {
  const { icon: Icon, className } = notificationIcons[notification.kind];
  return (
    <div className="flex w-full gap-3">
      <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full", className)}>
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className={cn("truncate text-sm", notification.read ? "text-fg-secondary" : "font-semibold text-fg")}>
            {notification.title}
          </span>
          {!notification.read && (
            <span className="size-2 shrink-0 rounded-full bg-primary">
              <span className="sr-only">Unread</span>
            </span>
          )}
        </span>
        <span className="mt-0.5 line-clamp-2 block text-xs text-fg-muted">{notification.body}</span>
        <RelativeTime date={notification.createdAt} className="mt-1 block text-xs text-fg-muted" />
      </span>
    </div>
  );
}

export function NotificationsMenu() {
  const { data, isPending } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const unread = data?.filter((n) => !n.read).length ?? 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
          <Bell aria-hidden />
          {unread > 0 && (
            <span className="absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-danger text-[10px] font-semibold text-white">
              {unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[calc(100vw-2rem)] max-w-sm p-0">
        <div className="flex items-center justify-between px-3.5 py-3">
          <span className="text-sm font-semibold">Notifications</span>
          {unread > 0 && (
            <Button variant="ghost" size="sm" onClick={() => markAll.mutate()} className="h-7 px-2 text-xs">
              <CheckCheck aria-hidden />
              Mark all read
            </Button>
          )}
        </div>
        <DropdownMenuSeparator className="mx-0 my-0" />
        <div className="max-h-96 overflow-y-auto p-1">
          {isPending &&
            Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="m-2 h-14" />)}
          {data?.length === 0 && <p className="px-3 py-8 text-center text-sm text-fg-muted">You&apos;re all caught up.</p>}
          {data?.slice(0, 6).map((n) => (
            <DropdownMenuItem key={n.id} asChild className="items-start py-2.5">
              <Link href={n.href ?? "/notifications"} onClick={() => !n.read && markRead.mutate(n.id)}>
                <NotificationRow notification={n} />
              </Link>
            </DropdownMenuItem>
          ))}
        </div>
        <DropdownMenuSeparator className="mx-0 my-0" />
        <DropdownMenuItem asChild className="justify-center rounded-none py-2.5 font-medium text-primary">
          <Link href="/notifications">View all notifications</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
