"use client";

import { Menu, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { inputBaseClass } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";
import { SidebarContent } from "./app-sidebar";
import { Logo } from "./logo";
import { NotificationsMenu } from "./notifications-menu";
import { UserMenu } from "./user-menu";

function GlobalSearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <form role="search" onSubmit={onSubmit} className="relative hidden w-full max-w-md sm:block">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted" aria-hidden />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search workspaces, sources, notes…"
        aria-label="Search everything"
        className={cn(inputBaseClass, "h-9 bg-surface-secondary pl-9 hover:bg-surface focus-visible:bg-surface")}
      />
    </form>
  );
}

function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation">
          <Menu aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" title="Navigation" hideHeader className="p-0">
        <div className="flex h-14 items-center border-b border-border px-4">
          <Logo />
        </div>
        <div className="min-h-0 flex-1">
          <SidebarContent onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-surface/90 px-3 backdrop-blur supports-[backdrop-filter]:bg-surface/75 sm:px-4 lg:px-6">
      <MobileNav />
      <Logo className="md:hidden" />
      <div className="flex flex-1 justify-center md:justify-start">
        <GlobalSearchForm />
      </div>
      <div className="flex items-center gap-1">
        <Button asChild variant="ghost" size="icon" className="sm:hidden" aria-label="Search">
          <Link href="/search">
            <Search aria-hidden />
          </Link>
        </Button>
        <Suspense fallback={<Skeleton className="size-9 rounded-md" />}>
          <NotificationsMenu />
        </Suspense>
        <Suspense fallback={<Skeleton className="size-9 rounded-full" />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}
