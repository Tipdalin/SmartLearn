"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { SETTINGS_SECTIONS } from "./settings-config";

const itemBase =
  "flex shrink-0 items-center gap-2.5 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function NavList({ activeId }: { activeId?: string }) {
  return (
    <ul className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] md:flex-col md:gap-0.5 md:overflow-visible md:pb-0">
      {SETTINGS_SECTIONS.map(({ id, label, icon: Icon }) => {
        const active = id === activeId;
        return (
          <li key={id} className="shrink-0">
            <Link
              href={`/settings/${id}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                itemBase,
                // Mobile: pills. md+: vertical list.
                "rounded-full border px-3.5 py-1.5 md:rounded-md md:border-0 md:px-3 md:py-2",
                active
                  ? "border-primary bg-primary-soft text-primary-soft-foreground"
                  : "border-border text-fg-secondary hover:bg-surface-hover hover:text-fg",
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function SettingsNav() {
  const pathname = usePathname();
  const activeId = pathname.split("/")[2];
  return (
    <nav aria-label="Settings sections">
      <NavList activeId={activeId} />
    </nav>
  );
}

/** Static fallback rendered while the pathname is resolved. */
export function SettingsNavFallback() {
  return (
    <nav aria-label="Settings sections">
      <NavList />
    </nav>
  );
}
