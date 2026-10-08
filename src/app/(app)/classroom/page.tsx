import type { Metadata } from "next";
import { ClassroomsView } from "@/components/classroom/classrooms-view";
import { PageContainer } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Classrooms" };

export default function ClassroomsPage() {
  return (
    <PageContainer className="flex flex-col gap-6">
      <ClassroomsView />
    </PageContainer>
  );
}
