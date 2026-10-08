import { Suspense } from "react";
import { PageContainer, PageHeader } from "@/components/shared/page-header";
import { SettingsNav, SettingsNavFallback } from "@/components/settings/settings-nav";

export default function SettingsLayout({ children }: LayoutProps<"/settings">) {
  return (
    <PageContainer className="flex flex-col gap-6">
      <PageHeader title="Settings" description="Manage your profile, preferences and account security." />
      <div className="flex flex-col gap-6 md:flex-row md:gap-8">
        <aside className="md:w-56 md:shrink-0">
          <div className="md:sticky md:top-20">
            <Suspense fallback={<SettingsNavFallback />}>
              <SettingsNav />
            </Suspense>
          </div>
        </aside>
        <div className="min-w-0 flex-1 md:max-w-3xl">{children}</div>
      </div>
    </PageContainer>
  );
}
