"use client";

import { Download } from "lucide-react";
import { useId } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AI_EXPLANATION_STYLE_OPTIONS,
  AI_RESPONSE_LENGTH_OPTIONS,
  AI_TOGGLES,
  LANGUAGE_OPTIONS,
  NOTIFICATION_TOGGLES,
  PRIVACY_TOGGLES,
} from "./settings-config";
import { PreferencesGate, RadioCardGroup, SettingsCard, SwitchRow, useSavePreferences } from "./settings-shared";

export function NotificationSettings() {
  const { save } = useSavePreferences();
  return (
    <PreferencesGate rows={5}>
      {(prefs) => (
        <SettingsCard title="Notification channels and topics" description="Changes are saved automatically.">
          <div className="divide-y divide-border">
            {NOTIFICATION_TOGGLES.map((toggle) => (
              <SwitchRow
                key={toggle.key}
                label={toggle.label}
                description={toggle.description}
                checked={prefs.notifications[toggle.key]}
                onCheckedChange={(checked) =>
                  save((p) => ({ ...p, notifications: { ...p.notifications, [toggle.key]: checked } }))
                }
              />
            ))}
          </div>
        </SettingsCard>
      )}
    </PreferencesGate>
  );
}

export function LanguageSettings() {
  const { save } = useSavePreferences();
  const triggerId = useId();
  return (
    <PreferencesGate rows={1}>
      {(prefs) => (
        <SettingsCard title="Interface language" description="Your AI tutor will also reply in this language by default.">
          <div className="flex max-w-xs flex-col gap-1.5">
            <Label htmlFor={triggerId}>Language</Label>
            <Select value={prefs.language} onValueChange={(language) => save((p) => ({ ...p, language }))}>
              <SelectTrigger id={triggerId}>
                <SelectValue placeholder="Select a language" />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <span lang={option.value}>{option.label}</span>
                    {option.label !== option.englishName && (
                      <span className="ml-1.5 text-fg-muted">({option.englishName})</span>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </SettingsCard>
      )}
    </PreferencesGate>
  );
}

export function AiSettings() {
  const { save } = useSavePreferences();
  return (
    <PreferencesGate rows={4}>
      {(prefs) => (
        <div className="flex flex-col gap-6">
          <SettingsCard title="Response style" description="Applies to the AI tutor and workspace chat.">
            <div className="flex flex-col gap-6">
              <RadioCardGroup
                label="Response length"
                value={prefs.ai.responseLength}
                onValueChange={(responseLength) => save((p) => ({ ...p, ai: { ...p.ai, responseLength } }))}
                options={AI_RESPONSE_LENGTH_OPTIONS}
              />
              <RadioCardGroup
                label="Explanation style"
                value={prefs.ai.preferredExplanationStyle}
                onValueChange={(preferredExplanationStyle) =>
                  save((p) => ({ ...p, ai: { ...p.ai, preferredExplanationStyle } }))
                }
                options={AI_EXPLANATION_STYLE_OPTIONS}
              />
            </div>
          </SettingsCard>
          <SettingsCard title="Answer extras">
            <div className="divide-y divide-border">
              {AI_TOGGLES.map((toggle) => (
                <SwitchRow
                  key={toggle.key}
                  label={toggle.label}
                  description={toggle.description}
                  checked={prefs.ai[toggle.key]}
                  onCheckedChange={(checked) => save((p) => ({ ...p, ai: { ...p.ai, [toggle.key]: checked } }))}
                />
              ))}
            </div>
          </SettingsCard>
        </div>
      )}
    </PreferencesGate>
  );
}

export function PrivacySettings() {
  const { save } = useSavePreferences();
  return (
    <div className="flex flex-col gap-6">
      <PreferencesGate rows={2}>
        {(prefs) => (
          <SettingsCard title="Visibility and data sharing">
            <div className="divide-y divide-border">
              {PRIVACY_TOGGLES.map((toggle) => (
                <SwitchRow
                  key={toggle.key}
                  label={toggle.label}
                  description={toggle.description}
                  checked={prefs.privacy[toggle.key]}
                  onCheckedChange={(checked) =>
                    save((p) => ({ ...p, privacy: { ...p.privacy, [toggle.key]: checked } }))
                  }
                />
              ))}
            </div>
          </SettingsCard>
        )}
      </PreferencesGate>
      <SettingsCard
        title="Your data"
        description="Download a copy of your workspaces, sources, notes and study history."
      >
        <Button
          variant="outline"
          onClick={() => toast.success("We're preparing your export. You'll get an email when it's ready.")}
        >
          <Download aria-hidden />
          Download my data
        </Button>
      </SettingsCard>
    </div>
  );
}
