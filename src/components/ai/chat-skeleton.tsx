import { Skeleton } from "@/components/ui/skeleton";

export function ChatSkeleton() {
  return (
    <div role="status" aria-label="Loading chat" className="flex flex-1">
      <div className="hidden w-72 shrink-0 flex-col gap-2 border-r border-border p-3 xl:flex">
        <Skeleton className="h-10" />
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-12" />
        ))}
      </div>
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        <Skeleton className="ml-auto h-12 w-2/3" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="mt-auto h-24 w-full rounded-xl" />
      </div>
    </div>
  );
}
