"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  Home as HomeIcon,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

const STORAGE_KEY = "beryl:entry-choice";

function hasChosenThisSession() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

function rememberChoice() {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Storage can be unavailable in private browsing; the modal still works.
  }
}

function subscribeToSession() {
  return () => {};
}

export function EntryModal() {
  const [dismissed, setDismissed] = useState(false);
  // False during SSR/hydration, then true only if this browser session has not chosen yet.
  const eligible = useSyncExternalStore(
    subscribeToSession,
    () => !hasChosenThisSession(),
    () => false,
  );
  const open = eligible && !dismissed;
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const dismiss = useCallback(() => {
    rememberChoice();
    setDismissed(true);
  }, []);

  const chooseStaffing = useCallback(() => {
    rememberChoice();
    setDismissed(true);
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  // Lock page scroll, close on Escape and keep keyboard focus inside the dialog.
  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (document.activeElement instanceof HTMLElement) {
      previousFocusRef.current = document.activeElement;
    }

    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 80);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
        return;
      }
      if (event.key !== "Tab") return;
      // The close button sits outside the scrollable panel, so include it in the trap loop.
      const focusable: HTMLElement[] = [];
      if (closeRef.current) focusable.push(closeRef.current);
      dialog?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ).forEach((element) => focusable.push(element));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
      const previous = previousFocusRef.current;
      if (previous && document.contains(previous)) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [open, dismiss]);

  if (!open) return null;

  return (
    <div
      className="btl-entry-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-[#040b18]/85 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
      <div className="relative w-full max-w-5xl">
        <button
          ref={closeRef}
          type="button"
          onClick={dismiss}
          aria-label="Close welcome dialog and continue browsing"
          className="absolute right-3 top-3 z-30 inline-flex size-10 items-center justify-center rounded-full bg-white/95 text-[#0a1628] shadow-lg ring-1 ring-black/10 transition hover:scale-105 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0c8a5a] focus-visible:ring-offset-2"
        >
          <X className="size-5" />
        </button>

        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="entry-modal-title"
          aria-describedby="entry-modal-desc"
          tabIndex={-1}
          className="btl-entry-panel max-h-[94dvh] overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-2xl outline-none"
        >
          <h2 id="entry-modal-title" className="sr-only">
            Welcome to Beryl — choose your experience
          </h2>
          <p id="entry-modal-desc" className="sr-only">
            Choose the cleaning and fumigation website for Abuja, or continue to the main Beryl
            Technology staffing website at its homepage.
          </p>

          <div className="relative grid md:grid-cols-2">
            {/* Left: cleaning & fumigation business */}
            <section
              aria-labelledby="entry-cleaning-title"
              className="relative isolate flex min-h-[330px] flex-col justify-end overflow-hidden bg-[#061730] p-6 pt-24 text-white sm:p-8 md:min-h-[570px] md:p-9"
            >
              <Image
                src="/images/cleaning/residential-cleaning.jpg"
                alt=""
                aria-hidden="true"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="-z-10 object-cover object-[62%_45%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-gradient-to-t from-[#03101f] via-[#03101f]/90 to-[#03101f]/35"
              />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#9be8c3]/30 bg-[#0c8a5a]/35 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#c7f5de] backdrop-blur">
                  <Sparkles className="size-3.5" /> Cleaning &amp; Fumigation
                </span>
                <h3
                  id="entry-cleaning-title"
                  className="mt-4 text-[1.85rem] font-bold leading-[1.08] tracking-tight sm:text-[2.15rem]"
                >
                  A spotless space,
                  <br />
                  one call away.
                </h3>
                <p className="mt-3 max-w-md text-[15px] leading-7 text-white/80">
                  Premium residential, commercial and industrial cleaning, plus fumigation and
                  pest control for homes and businesses across Abuja.
                </p>
                <p className="mt-3 text-sm font-semibold italic text-[#9be8c3]">
                  &ldquo;One call cleans it all&hellip;&rdquo;
                </p>
                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-white/85">
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="size-3.5 text-[#9be8c3]" /> Homes &amp; offices
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="size-3.5 text-[#9be8c3]" /> Industrial cleaning
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="size-3.5 text-[#9be8c3]" /> Fumigation
                  </li>
                </ul>
                <Link
                  href="/cleaning"
                  onClick={rememberChoice}
                  className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0c8a5a] px-6 text-sm font-semibold text-white shadow-lg shadow-black/25 transition hover:bg-[#0a754d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#03101f] sm:w-auto"
                >
                  Explore cleaning services <ArrowRight className="size-4" />
                </Link>
              </div>
            </section>

            {/* Right: regular & domestic staffing */}
            <section
              aria-labelledby="entry-staffing-title"
              className="relative isolate flex min-h-[330px] flex-col justify-end overflow-hidden bg-[#071a3c] p-6 py-8 text-white sm:p-8 md:min-h-[570px] md:p-9"
            >
              <Image
                src="/images/hero-home-staffing.jpg"
                alt=""
                aria-hidden="true"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="-z-10 object-cover object-[66%_28%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-gradient-to-t from-[#050f24] via-[#081b3e]/90 to-[#081b3e]/45"
              />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-white/90 backdrop-blur">
                  <BriefcaseBusiness className="size-3.5" /> Beryl Technology Ltd.
                </span>
                <h3
                  id="entry-staffing-title"
                  className="mt-4 text-[1.85rem] font-bold leading-[1.08] tracking-tight sm:text-[2.15rem]"
                >
                  Regular &amp; domestic
                  <br />
                  staffing.
                </h3>
                <p className="mt-3 max-w-md text-[15px] leading-7 text-white/80">
                  Trained, verified and certified staff for homes and organisations &mdash; from
                  housekeepers and nannies to chefs, drivers, cleaners and professional roles.
                </p>
                <p className="mt-3 text-sm font-semibold italic text-[#f5b8b4]">
                  The right people, where they matter most.
                </p>
                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-white/85">
                  <li className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5 text-[#f5b8b4]" /> Verified &amp; certified
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <HomeIcon className="size-3.5 text-[#f5b8b4]" /> Household staffing
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <BriefcaseBusiness className="size-3.5 text-[#f5b8b4]" /> Corporate roles
                  </li>
                </ul>
                <button
                  type="button"
                  onClick={chooseStaffing}
                  className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-[#0a1628] shadow-lg shadow-black/25 transition hover:bg-[#e7effb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#050f24] sm:w-auto"
                >
                  Continue to main website <ArrowRight className="size-4" />
                </button>
              </div>
            </section>

            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 hidden size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[10px] font-bold uppercase tracking-wider text-[#52627a] shadow-md ring-1 ring-black/5 md:flex"
            >
              or
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
