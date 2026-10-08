import { Sparkles } from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils/cn";

export function Logo({ collapsed, href = "/dashboard", className }: { collapsed?: boolean; href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2 rounded-md font-semibold tracking-tight text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      aria-label={`${siteConfig.name} home`}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Sparkles className="size-4.5" aria-hidden />
      </span>
      {!collapsed && <span className="text-[15px]">{siteConfig.name}</span>}
    </Link>
  );
}
