"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { navItems, siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className={cn(
      "flex shrink-0 items-center justify-center rounded-md bg-[#0c2a6c] font-bold tracking-widest text-[#fafcfe]",
      compact ? "size-9 text-xs" : "size-11 text-sm"
    )}>
      B<span className="text-[#f22c2d]">T</span>L
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#d8dfe7]/80 bg-[#f9fbfe]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-7 lg:px-10">
        <Link href="/" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)} aria-label={`${siteConfig.name} home`}>
          <BrandMark />
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-[#0a1628] sm:text-base max-[380px]:hidden">
              {siteConfig.name}
            </span>
            <span className="hidden text-sm font-bold text-[#0a1628] max-[380px]:block">Beryl</span>
            <span className="hidden text-xs text-[#556175] sm:block">{siteConfig.tagline}</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
          {navItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "text-sm font-semibold transition-colors hover:text-[#0a1628]",
                  active ? "text-[#0a1628]" : "text-[#556175]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md text-[#0c2a6c] hover:bg-[#e7effb] hover:text-[#0a1628] lg:hidden"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-controls="mobile-navigation"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <Link
            href="/careers"
            className="inline-flex h-10 min-h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[#f22c2d] px-3 text-sm font-medium text-[#fafcfe] shadow-sm transition-colors hover:bg-[#d81f20] sm:px-4"
          >
            <span className="sm:hidden">Apply</span>
            <span className="hidden sm:inline">See open roles</span>
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>

      <nav id="mobile-navigation" aria-label="Mobile navigation" className={cn("border-t border-[#d8dfe7] bg-[#f9fbfe]", open ? "block" : "hidden")}>
        <div className="mx-auto flex max-w-7xl flex-col items-stretch gap-1 px-4 py-3 sm:px-7">
          {navItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-3 text-sm font-semibold hover:bg-[#e7effb]",
                  active ? "bg-[#e7effb] text-[#0a1628]" : "text-[#0a1628]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
