"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Tooltip } from "@/components/ui/primitives";
import { cn } from "@/lib/utils/cn";
import { isNavActive, type NavItem } from "./nav-config";

interface NavLinksProps {
  items: NavItem[];
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function NavLinks({ items, collapsed, onNavigate }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <ul className="flex flex-col gap-0.5">
      {items.map((item) => {
        const active = isNavActive(pathname, item);
        const link = (
          <Link
            href={item.href}
            onNavigate={onNavigate}
            aria-current={active ? "page" : undefined}
            aria-label={collapsed ? item.label : undefined}
            className={cn(
              "group flex h-9 items-center gap-3 rounded-md px-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              collapsed && "justify-center px-0",
              active
                ? "bg-primary-soft text-primary-soft-foreground"
                : "text-fg-secondary hover:bg-surface-hover hover:text-fg",
            )}
          >
            <item.icon
              className={cn("size-4.5 shrink-0", active ? "text-primary" : "text-fg-muted group-hover:text-fg")}
              aria-hidden
            />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        );
        return (
          <li key={item.href}>
            {collapsed ? (
              <Tooltip content={item.label} side="right">
                {link}
              </Tooltip>
            ) : (
              link
            )}
          </li>
        );
      })}
    </ul>
  );
}
