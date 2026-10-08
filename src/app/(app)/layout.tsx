import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar, AppSidebarSkeleton } from "@/components/layout/app-sidebar";
import { MobileBottomNav, MobileBottomNavSkeleton } from "@/components/layout/mobile-bottom-nav";
import { PageSkeleton } from "@/components/shared/page-skeleton";

/**
 * Authenticated application shell. Pathname- and data-dependent regions are
 * wrapped in Suspense so the static frame can be prerendered.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Suspense fallback={<AppSidebarSkeleton />}>
        <AppSidebar />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main id="main" tabIndex={-1} className="flex min-h-0 flex-1 flex-col pb-16 focus:outline-none md:pb-0">
          <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
        </main>
      </div>
      <Suspense fallback={<MobileBottomNavSkeleton />}>
        <MobileBottomNav />
      </Suspense>
    </div>
  );
}
