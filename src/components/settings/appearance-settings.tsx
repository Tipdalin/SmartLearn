"use client";

import { useTheme } from "@/components/providers/theme-provider";
import { THEME_OPTIONS } from "./settings-config";
import { RadioCardGroup, SettingsCard } from "./settings-shared";

/** Theme is a per-device preference, applied immediately through the theme provider. */
export function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  return (
    <SettingsCard title="Theme" description="Saved on this device and applied instantly.">
      <RadioCardGroup label="Theme" hideLabel value={theme} onValueChange={setTheme} options={THEME_OPTIONS} />
    </SettingsCard>
  );
}
