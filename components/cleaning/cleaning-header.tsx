"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarCheck, Clock, MapPin, Menu, Phone, Sparkles, X } from "lucide-react";
import { cleaningConfig } from "@/lib/content/cleaning";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Services", href: "#services" },
  { label: "Why Us", href: "#why-us" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Reviews", href: "#reviews" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
] as const;

export function CleaningHeader() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="bg-cl-navy-deep text-white/80">
        <div className="mx-auto flex h-9 max-w-6xl items-center justify-between gap-3 px-5 text-[11px] sm:px-7 sm:text-xs lg:px-8">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5 text-cl-green-mint" aria-hidden="true" />
            Serving Abuja &amp; environs
          </span>
          <span className="hidden items-center gap-1.5 md:inline-flex">
            <Clock className="size-3.5 text-cl-green-mint" aria-hidden="true" />
            {cleaningConfig.hours}
          </span>
          <a
            href={cleaningConfig.phoneHref}
            className="inline-flex items-center gap-1.5 font-semibold text-white transition-colors hover:text-cl-green-mint"
          >
            <Phone className="size-3.5" aria-hidden="true" />
            {cleaningConfig.phoneDisplay}
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-cl-line/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between gap-3 px-5 sm:px-7 lg:px-8">
          <Link
            href="/cleaning"
            onClick={() => setOpen(false)}
            className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green focus-visible:ring-offset-2"
            aria-label="Beryl Cleaning & Fumigation home"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-cl-green text-white shadow-sm shadow-cl-green/25">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[1.35rem] font-extrabold tracking-tight text-cl-navy">Beryl</span>
              <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.17em] text-cl-green">
                Cleaning &amp; Fumigation
              </span>
            </span>
          </Link>

          <nav aria-label="Cleaning website navigation" className="hidden items-center gap-6 lg:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-semibold text-cl-navy/75 transition-colors hover:text-cl-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green focus-visible:ring-offset-2 rounded"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={cleaningConfig.phoneHref}
              className="hidden items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-cl-navy transition-colors hover:text-cl-green xl:inline-flex"
            >
              <Phone className="size-4 text-cl-green" aria-hidden="true" />
              {cleaningConfig.phoneDisplay}
            </a>
            <a
              href="#book"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-cl-green px-4 text-sm font-semibold text-white shadow-sm shadow-cl-green/20 transition-colors hover:bg-cl-green-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green focus-visible:ring-offset-2 sm:px-5"
            >
              <CalendarCheck className="size-4" aria-hidden="true" />
              <span className="sm:hidden">Book</span>
              <span className="hidden sm:inline">Book a Cleaning</span>
            </a>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              aria-controls="cleaning-mobile-nav"
              aria-expanded={open}
              className="inline-flex size-11 items-center justify-center rounded-xl border border-cl-line text-cl-navy transition-colors hover:bg-cl-grey focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green lg:hidden"
            >
              {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <nav
          id="cleaning-mobile-nav"
          aria-label="Mobile navigation"
          className={cn(
            "border-t border-cl-line bg-white shadow-lg lg:hidden",
            open ? "block" : "hidden",
          )}
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4 sm:px-7">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-[15px] font-semibold text-cl-navy transition-colors hover:bg-cl-grey"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-3 grid gap-2 border-t border-cl-line pt-4 sm:grid-cols-2">
              <a
                href={cleaningConfig.phoneHref}
                onClick={() => setOpen(false)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-cl-line text-sm font-semibold text-cl-navy transition-colors hover:bg-cl-grey"
              >
                <Phone className="size-4 text-cl-green" aria-hidden="true" />
                Call {cleaningConfig.phoneDisplay}
              </a>
              <a
                href="#book"
                onClick={() => setOpen(false)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-cl-green text-sm font-semibold text-white transition-colors hover:bg-cl-green-dark"
              >
                <CalendarCheck className="size-4" aria-hidden="true" />
                Book a Cleaning Service
              </a>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
