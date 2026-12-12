"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Phone } from "lucide-react";
import { navItems, siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#e8e2da]/80 bg-[#fbf8f4]/92 backdrop-blur-md">
      <div className="container-shell flex h-[76px] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dfeae7] text-[13px] font-bold tracking-wide text-[#2f5d57]">
            BTL
          </div>
          <div className="leading-none">
            <div className="font-display text-[1.7rem] text-[#243332]">{siteConfig.name}</div>
            <div className="mt-1 text-[11px] font-medium tracking-[0.16em] text-[#6d7b78] uppercase">
              {siteConfig.tagline}
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-[15px] transition-colors hover:text-[#23413d]",
                  active ? "text-[#23413d] font-medium" : "text-[#556564]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a href={siteConfig.phoneHref} className="hidden xl:inline-flex items-center gap-2 text-sm text-[#556564] hover:text-[#23413d]">
            <Phone className="h-4 w-4" />
            {siteConfig.phone}
          </a>
          <Button asChild>
            <Link href="/jobs#job-application">Apply <span className="hidden xl:inline">See open roles</span></Link>
          </Button>
        </div>

        <button
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#ddd6cd] bg-white text-[#2f3a38] lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#e8e2da] bg-[#fbf8f4] lg:hidden">
          <nav className="container-shell flex flex-col py-4">
            {navItems.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-lg px-2 py-3 text-[15px]",
                    active ? "bg-[#eef4f2] text-[#23413d] font-medium" : "text-[#556564]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-3 flex flex-col gap-3 border-t border-[#e8e2da] pt-4">
              <a href={siteConfig.phoneHref} className="inline-flex items-center gap-2 px-2 text-sm text-[#556564]">
                <Phone className="h-4 w-4" /> {siteConfig.phone}
              </a>
              <Button asChild className="w-full">
                <Link href="/jobs#job-application" onClick={() => setOpen(false)}>Apply / See open roles</Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
