import type { Metadata } from "next";
import { PageContainer } from "@/components/shared/page-header";
import { WorkspacesView } from "@/components/workspace/workspaces-view";

export const metadata: Metadata = { title: "My Workspaces" };

export default function WorkspacesPage() {
  return (
    <PageContainer>
      <WorkspacesView />
    </PageContainer>
  );
}
