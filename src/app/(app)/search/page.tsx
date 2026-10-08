import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchView, SearchViewSkeleton } from "@/components/search/search-view";
import { PageContainer, PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <PageContainer className="flex max-w-4xl flex-col gap-6">
      <PageHeader title="Search" description="Find anything across your workspaces, classrooms and AI conversations." />
      <Suspense fallback={<SearchViewSkeleton />}>
        <SearchView />
      </Suspense>
    </PageContainer>
  );
}
