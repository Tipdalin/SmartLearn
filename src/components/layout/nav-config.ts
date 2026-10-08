import {
  Bot,
  FolderOpen,
  GraduationCap,
  House,
  Layers,
  LayoutDashboard,
  Settings,
  User,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Extra path prefixes that should mark this item active. */
  match?: string[];
}

export const primaryNav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Workspaces", href: "/workspace", icon: FolderOpen },
  { label: "Classrooms", href: "/classroom", icon: GraduationCap },
  { label: "AI Tutor", href: "/tutor", icon: Bot },
  { label: "Learning", href: "/learning", icon: Layers },
];

export const secondaryNav: NavItem[] = [
  { label: "Settings", href: "/settings", icon: Settings },
];

export const mobileNav: NavItem[] = [
  { label: "Home", href: "/dashboard", icon: House },
  { label: "Workspaces", href: "/workspace", icon: FolderOpen },
  { label: "Classrooms", href: "/classroom", icon: GraduationCap },
  { label: "AI Tutor", href: "/tutor", icon: Bot },
  { label: "Profile", href: "/settings/profile", icon: User, match: ["/settings"] },
];

export function isNavActive(pathname: string, item: NavItem) {
  const prefixes = [item.href, ...(item.match ?? [])];
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Inside a single workspace the global sidebar collapses to make room for workspace navigation. */
export function isInsideWorkspace(pathname: string) {
  return /^\/workspace\/[^/]+/.test(pathname);
}
