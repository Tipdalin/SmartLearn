"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Check, type LucideIcon } from "lucide-react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { useCallback, useId, type ReactNode } from "react";
import { QueryState } from "@/components/shared/query-state";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/field";
import { Switch } from "@/components/ui/primitives";
import { Skeleton } from "@/components/ui/skeleton";
import { queryKeys } from "@/features/query-keys";
import { usePreferences, useUpdatePreferences } from "@/features/user/queries";
import { cn } from "@/lib/utils/cn";
import type { UserPreferences } from "@/types";

/* ---------- Layout ---------- */

export function SettingsCard({
  title,
  description,
  action,
  children,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader title={title} description={description} action={action} />
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export function SettingsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading settings" className="flex flex-col gap-4">
      <Skeleton className="h-5 w-40" />
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-16" />
      ))}
    </div>
  );
}

/* ---------- Switch row ---------- */

interface SwitchRowProps {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}

/** Labelled switch with a description wired up through aria-describedby. */
export function SwitchRow({ label, description, checked, onCheckedChange, disabled }: SwitchRowProps) {
  const id = useId();
  const descriptionId = description ? `${id}-description` : undefined;
  return (
    <div className="flex items-start justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <Label htmlFor={id} className="cursor-pointer">
          {label}
        </Label>
        {description && (
          <p id={descriptionId} className="mt-0.5 text-sm text-fg-muted">
            {description}
          </p>
        )}
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-describedby={descriptionId}
        className="mt-0.5"
      />
    </div>
  );
}

/* ---------- Radio cards ---------- */

export interface RadioCardOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  icon?: LucideIcon;
}

interface RadioCardGroupProps<T extends string> {
  label: string;
  hideLabel?: boolean;
  value: T;
  onValueChange: (value: T) => void;
  options: RadioCardOption<T>[];
  className?: string;
}

/** Arrow-key navigable radio group rendered as selectable cards. */
export function RadioCardGroup<T extends string>({
  label,
  hideLabel,
  value,
  onValueChange,
  options,
  className,
}: RadioCardGroupProps<T>) {
  const labelId = useId();
  return (
    <div>
      <p id={labelId} className={cn("mb-2 text-sm font-medium text-fg", hideLabel && "sr-only")}>
        {label}
      </p>
      <RadioGroupPrimitive.Root
        aria-labelledby={labelId}
        value={value}
        onValueChange={(next) => {
          const match = options.find((o) => o.value === next);
          if (match) onValueChange(match.value);
        }}
        className={cn("grid gap-3 sm:grid-cols-3", className)}
      >
        {options.map((option) => {
          const Icon = option.icon;
          const selected = option.value === value;
          return (
            <RadioGroupPrimitive.Item
              key={option.value}
              value={option.value}
              className={cn(
                "relative flex flex-col items-start gap-2 rounded-lg border bg-surface p-4 text-left transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                selected ? "border-primary ring-1 ring-primary" : "border-border",
              )}
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-fg">
                  {Icon && <Icon className={cn("size-4", selected ? "text-primary" : "text-fg-muted")} aria-hidden />}
                  {option.label}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full border",
                    selected ? "border-primary bg-primary text-primary-foreground" : "border-border-strong",
                  )}
                >
                  <RadioGroupPrimitive.Indicator>
                    <Check className="size-3" strokeWidth={3} />
                  </RadioGroupPrimitive.Indicator>
                </span>
              </span>
              {option.description && <span className="text-sm text-fg-muted">{option.description}</span>}
            </RadioGroupPrimitive.Item>
          );
        })}
      </RadioGroupPrimitive.Root>
    </div>
  );
}

/* ---------- Preferences ---------- */

type PreferencesUpdater = (current: UserPreferences) => UserPreferences;

/**
 * Applies a change to the latest cached preferences and saves it. The mutation
 * updates the cache optimistically and rolls back on failure.
 */
export function useSavePreferences() {
  const queryClient = useQueryClient();
  const mutation = useUpdatePreferences();
  const { mutate } = mutation;
  const save = useCallback(
    (update: PreferencesUpdater) => {
      const current = queryClient.getQueryData<UserPreferences>(queryKeys.user.preferences);
      if (!current) return;
      mutate(update(current));
    },
    [queryClient, mutate],
  );
  return { save, isPending: mutation.isPending };
}

/** Loads preferences with standard skeleton and error states. */
export function PreferencesGate({ children, rows }: { children: (preferences: UserPreferences) => ReactNode; rows?: number }) {
  const preferences = usePreferences();
  return (
    <QueryState query={preferences} loading={<SettingsSkeleton rows={rows} />} errorTitle="Couldn't load your preferences">
      {children}
    </QueryState>
  );
}
