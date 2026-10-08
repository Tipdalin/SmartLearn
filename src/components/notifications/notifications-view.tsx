"use client";

import { BellOff, CheckCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { NotificationRow } from "@/components/layout/notifications-menu";
import { ListSkeleton } from "@/components/shared/page-skeleton";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SegmentedList, SegmentedTrigger, Tabs } from "@/components/ui/tabs";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from "@/features/misc/queries";
import { cn } from "@/lib/utils/cn";
import type { AppNotification } from "@/types";

type Filter = "all" | "unread";

export function NotificationsView() {
  const notifications = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");

  const unreadCount = notifications.data?.filter((n) => !n.read).length ?? 0;
  const visible = notifications.data?.filter((n) => filter === "all" || !n.read) ?? [];

  const open = (notification: AppNotification) => {
    if (!notification.read) markRead.mutate(notification.id);
    if (notification.href) router.push(notification.href);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={filter} onValueChange={(v) => setFilter(v === "unread" ? "unread" : "all")}>
          <SegmentedList aria-label="Filter notifications">
            <SegmentedTrigger value="all">All</SegmentedTrigger>
            <SegmentedTrigger value="unread">
              Unread
              {unreadCount > 0 && (
                <span className="rounded-full bg-primary px-1.5 text-xs font-semibold tabular-nums text-primary-foreground">
                  {unreadCount}
                </span>
              )}
            </SegmentedTrigger>
          </SegmentedList>
        </Tabs>
        <Button
          variant="outline"
          size="sm"
          onClick={() => markAll.mutate()}
          disabled={unreadCount === 0}
          loading={markAll.isPending}
        >
          <CheckCheck aria-hidden />
          Mark all as read
        </Button>
      </div>

      {notifications.isPending ? (
        <ListSkeleton rows={5} className="h-20" />
      ) : notifications.isError ? (
        <ErrorState
          title="Couldn't load notifications"
          description={notifications.error.message}
          onRetry={() => notifications.refetch()}
        />
      ) : visible.length === 0 ? (
        filter === "unread" && notifications.data.length > 0 ? (
          <EmptyState
            icon={CheckCheck}
            title="You're all caught up"
            description="No unread notifications."
            action={
              <Button variant="outline" size="sm" onClick={() => setFilter("all")}>
                View all notifications
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={BellOff}
            title="No notifications yet"
            description="We'll let you know when sources finish processing, AI content is ready or your classrooms have updates."
          />
        )
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-border" aria-label={filter === "unread" ? "Unread notifications" : "All notifications"}>
            {visible.map((notification) => (
              <li key={notification.id}>
                <button
                  type="button"
                  onClick={() => open(notification)}
                  className={cn(
                    "flex w-full px-4 py-3.5 text-left transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                    !notification.read && "bg-primary-soft/40",
                  )}
                >
                  <NotificationRow notification={notification} />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
