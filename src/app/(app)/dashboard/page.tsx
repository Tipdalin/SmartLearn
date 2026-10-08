import type { Metadata } from "next";
import {
  ContinueLearning,
  Greeting,
  JoinedClassrooms,
  RecentConversations,
  RecentSources,
  RecentWorkspaces,
  RecommendedActivities,
  StatsStrip,
} from "@/components/dashboard/dashboard-sections";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { PageContainer } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <PageContainer className="flex flex-col gap-8">
      <div className="flex flex-col gap-5">
        <Greeting />
        <QuickActions />
      </div>
      <StatsStrip />
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-8 lg:col-span-2">
          <ContinueLearning />
          <RecentWorkspaces />
          <JoinedClassrooms />
        </div>
        <aside className="flex min-w-0 flex-col gap-6" aria-label="Activity">
          <RecommendedActivities />
          <RecentSources />
          <RecentConversations />
        </aside>
      </div>
    </PageContainer>
  );
}
