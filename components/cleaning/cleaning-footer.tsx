import Link from "next/link";
import { Clock, MapPin, Phone, Sparkles } from "lucide-react";
import { cleaningConfig, cleaningWhatsAppUrl } from "@/lib/content/cleaning";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, XIcon } from "./icons";

const serviceLinks = [
  { label: "Residential Cleaning", href: "#services" },
  { label: "Commercial Cleaning", href: "#services" },
  { label: "Industrial & Exterior Cleaning", href: "#services" },
  { label: "Fumigation & Pest Control", href: "#services" },
  { label: "Book a Cleaning Service", href: "#book" },
];

const exploreLinks = [
  { label: "Why Choose Us", href: "#why-us" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Customer Reviews", href: "#reviews" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

const socials = [
  { label: "WhatsApp", href: cleaningWhatsAppUrl(), Icon: WhatsAppIcon },
  { label: "Instagram", href: cleaningConfig.socials.instagram, Icon: InstagramIcon },
  { label: "Facebook", href: cleaningConfig.socials.facebook, Icon: FacebookIcon },
  { label: "X", href: cleaningConfig.socials.x, Icon: XIcon },
];

export function CleaningFooter() {
  return (
    <footer className="mt-auto bg-cl-navy-deep text-white/70">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-4 pt-14 sm:px-7 md:grid-cols-2 lg:grid-cols-[1.3fr_0.85fr_0.8fr_1.05fr] lg:px-8">
        <div>
          <Link
            href="/cleaning"
            className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green-mint focus-visible:ring-offset-2 focus-visible:ring-offset-cl-navy-deep"
            aria-label="Beryl Cleaning & Fumigation home"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-cl-green text-white">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[1.3rem] font-extrabold tracking-tight text-white">Beryl</span>
              <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.17em] text-cl-green-mint">
                Cleaning &amp; Fumigation
              </span>
            </span>
          </Link>
          <p className="mt-4 text-sm font-semibold italic text-cl-green-mint">{cleaningConfig.motto}</p>
          <p className="mt-2 max-w-xs text-sm leading-6 text-white/65">
            Premium residential, commercial and industrial cleaning, plus fumigation and pest
            control for homes and businesses across Abuja.
          </p>
          <div className="mt-5 flex items-center gap-2.5">
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${cleaningConfig.name} on ${label}`}
                className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-cl-green hover:bg-cl-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green-mint"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white">Services</h2>
          <ul className="mt-4 space-y-2.5">
            {serviceLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="text-sm text-white/65 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green-mint rounded"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white">Explore</h2>
          <ul className="mt-4 space-y-2.5">
            {exploreLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="text-sm text-white/65 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green-mint rounded"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-white">Contact</h2>
          <ul className="mt-4 space-y-3.5 text-sm">
            <li>
              <a
                href={cleaningConfig.phoneHref}
                className="inline-flex items-center gap-2.5 font-semibold text-white transition-colors hover:text-cl-green-mint"
              >
                <Phone className="size-4 shrink-0 text-cl-green-mint" aria-hidden="true" />
                {cleaningConfig.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={cleaningWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 text-white/70 transition-colors hover:text-white"
              >
                <WhatsAppIcon className="size-4 shrink-0 text-cl-green-mint" />
                WhatsApp booking
              </a>
            </li>
            <li className="flex items-start gap-2.5 text-white/65">
              <MapPin className="mt-0.5 size-4 shrink-0 text-cl-green-mint" aria-hidden="true" />
              <address className="not-italic">
                {cleaningConfig.location}
                <span className="mt-1 block text-xs text-white/50">
                  Serving Abuja Municipal and surrounding areas.
                </span>
              </address>
            </li>
            <li className="flex items-start gap-2.5 text-white/65">
              <Clock className="mt-0.5 size-4 shrink-0 text-cl-green-mint" aria-hidden="true" />
              {cleaningConfig.hours}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 pb-24 pt-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-7 lg:px-8">
          <p>© {new Date().getFullYear()} {cleaningConfig.name}. All rights reserved.</p>
          <p>
            Part of{" "}
            <Link href="/" className="font-semibold text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline">
              Beryl Technology Ltd.
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
