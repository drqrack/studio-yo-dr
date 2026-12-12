"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { SignOutButton } from "./sign-out-button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type NavItem = { href: string; label: string; icon: LucideIcon };

export function AppShell({
  nav,
  roleLabel,
  userName,
  children,
}: {
  nav: NavItem[];
  roleLabel: string;
  userName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  const navLinks = (
    <nav className="flex flex-col gap-1">
      {nav.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setOpen(false)}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors",
            isActive(item.href)
              ? "bg-primary/10 font-medium text-primary"
              : "text-muted-foreground hover:bg-secondary hover:text-foreground",
          )}
        >
          <item.icon className="size-4" />
          {item.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-dvh">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card/40 p-4 md:flex">
        <Link href="/" className="mb-6 px-2">
          <Logo className="h-7" />
        </Link>
        <Badge variant="muted" className="mb-4 w-fit">
          {roleLabel}
        </Badge>
        {navLinks}
        <div className="mt-auto border-t border-border pt-3">
          <p className="px-3 pb-2 text-xs text-muted-foreground">{userName}</p>
          <SignOutButton />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="flex h-16 items-center justify-between border-b border-border px-4 md:hidden">
          <Link href="/">
            <Logo className="h-6" />
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-10 items-center justify-center rounded-full border border-border"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </header>

        {open ? (
          <div className="border-b border-border bg-card/60 p-4 md:hidden">
            {navLinks}
            <div className="mt-3 border-t border-border pt-3">
              <SignOutButton />
            </div>
          </div>
        ) : null}

        <main className="flex-1 p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
