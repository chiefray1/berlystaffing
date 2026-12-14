"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Phone, ChevronDown } from "lucide-react";
import { navItems, serviceNav, siteConfig } from "@/lib/site";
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
            if (item.href === "/services") {
              return (
                <div key={item.href} className="group relative">
                  <Link
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-1 text-[15px] transition-colors hover:text-[#23413d]",
                      active ? "text-[#23413d] font-medium" : "text-[#556564]"
                    )}
                  >
                    {item.label}
                    <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" />
                  </Link>
                  <div className="invisible absolute left-1/2 top-full z-50 w-60 -translate-x-1/2 pt-3 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <div className="overflow-hidden rounded-2xl border border-[#e6e0d8] bg-white p-2 shadow-[0_18px_40px_-24px_rgba(34,51,50,0.35)]">
                      {serviceNav.map((service) => (
                        <Link
                          key={service.href}
                          href={service.href}
                          className="block rounded-xl px-3 py-2.5 text-sm text-[#556564] transition hover:bg-[#f4f1ec] hover:text-[#23413d]"
                        >
                          {service.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }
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
          <Button asChild variant="outline" className="hidden xl:inline-flex">
            <Link href="/staffing-request">Hire staff</Link>
          </Button>
          <Button asChild>
            <Link href="/jobs">Find a role</Link>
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
                <div key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "rounded-lg px-2 py-3 text-[15px]",
                      active ? "bg-[#eef4f2] text-[#23413d] font-medium" : "text-[#556564]"
                    )}
                  >
                    {item.label}
                  </Link>
                  {item.href === "/services" ? (
                    <div className="mb-1 ml-3 border-l border-[#e2dbd2] pl-3">
                      {serviceNav.filter((service) => service.href !== "/services").map((service) => (
                        <Link
                          key={service.href}
                          href={service.href}
                          onClick={() => setOpen(false)}
                          className="block rounded-lg px-2 py-2 text-sm text-[#667472] hover:bg-[#f1eeea] hover:text-[#23413d]"
                        >
                          {service.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
            <div className="mt-3 flex flex-col gap-3 border-t border-[#e8e2da] pt-4">
              <a href={siteConfig.phoneHref} className="inline-flex items-center gap-2 px-2 text-sm text-[#556564]">
                <Phone className="h-4 w-4" /> {siteConfig.phone}
              </a>
              <Button asChild className="w-full">
                <Link href="/jobs" onClick={() => setOpen(false)}>Find a role</Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/staffing-request" onClick={() => setOpen(false)}>Hire staff</Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
