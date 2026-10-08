import { PageContainer } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export function ClassroomSkeleton() {
  return (
    <PageContainer>
      <div role="status" aria-label="Loading classroom" className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-72 max-w-full" />
          <Skeleton className="h-4 w-96 max-w-full" />
          <Skeleton className="h-4 w-56" />
        </div>
        <Skeleton className="h-10 w-full" />
        <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
          <div className="flex flex-col gap-2">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
          <Skeleton className="hidden h-96 lg:block" />
        </div>
      </div>
    </PageContainer>
  );
}
