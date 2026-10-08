import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense, type ComponentType } from "react";
import { AccountSettings } from "@/components/settings/account-settings";
import { AppearanceSettings } from "@/components/settings/appearance-settings";
import {
  AiSettings,
  LanguageSettings,
  NotificationSettings,
  PrivacySettings,
} from "@/components/settings/preference-settings";
import { ProfileSettings } from "@/components/settings/profile-settings";
import { SecuritySettings } from "@/components/settings/security-settings";
import { SettingsSkeleton } from "@/components/settings/settings-shared";
import {
  getSettingsSection,
  isSettingsSection,
  SETTINGS_SECTION_IDS,
  type SettingsSectionId,
} from "@/components/settings/settings-config";

const sectionViews: Record<SettingsSectionId, ComponentType> = {
  profile: ProfileSettings,
  account: AccountSettings,
  appearance: AppearanceSettings,
  notifications: NotificationSettings,
  language: LanguageSettings,
  ai: AiSettings,
  privacy: PrivacySettings,
  security: SecuritySettings,
};

export function generateStaticParams() {
  return SETTINGS_SECTION_IDS.map((section) => ({ section }));
}

export async function generateMetadata({ params }: PageProps<"/settings/[section]">): Promise<Metadata> {
  const { section } = await params;
  if (!isSettingsSection(section)) return { title: "Settings" };
  return { title: `${getSettingsSection(section).label} · Settings` };
}

export default async function SettingsSectionPage({ params }: PageProps<"/settings/[section]">) {
  const { section } = await params;
  if (!isSettingsSection(section)) notFound();

  const { label, description } = getSettingsSection(section);
  const View = sectionViews[section];

  return (
    <section aria-labelledby="settings-section-title" className="flex flex-col gap-5">
      <div>
        <h2 id="settings-section-title" className="text-lg font-semibold text-fg">
          {label}
        </h2>
        <p className="mt-0.5 text-sm text-fg-muted">{description}</p>
      </div>
      <Suspense fallback={<SettingsSkeleton />}>
        <View />
      </Suspense>
    </section>
  );
}
