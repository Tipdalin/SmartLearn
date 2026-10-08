import type { Metadata } from "next";
import { Suspense } from "react";
import { NotificationsView } from "@/components/notifications/notifications-view";
import { ListSkeleton } from "@/components/shared/page-skeleton";
import { PageContainer, PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <PageContainer className="flex max-w-3xl flex-col gap-6">
      <PageHeader title="Notifications" description="Updates about your sources, AI generations and classrooms." />
      <Suspense fallback={<ListSkeleton rows={5} className="h-20" />}>
        <NotificationsView />
      </Suspense>
    </PageContainer>
  );
}
