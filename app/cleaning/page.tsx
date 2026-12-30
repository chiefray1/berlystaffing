import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Factory,
  HeartHandshake,
  Home,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Wallet,
  Wrench,
} from "lucide-react";
import { CleaningBookingForm } from "@/components/cleaning/cleaning-booking-form";
import { ServiceBookButton } from "@/components/cleaning/service-book-button";
import { WhatsAppIcon } from "@/components/cleaning/icons";
import { siteConfig } from "@/lib/site";
import {
  cleaningConfig,
  cleaningFaqs,
  cleaningPillars,
  cleaningProcessSteps,
  cleaningReasons,
  cleaningServiceGroups,
  cleaningTestimonials,
  cleaningWhatsAppUrl,
} from "@/lib/content/cleaning";

const groupIcons = [Home, Building2, ShieldCheck] as const;
const pillarIcons = [Home, Building2, Factory, ShieldCheck] as const;
const reasonIcons = [UserCheck, Wrench, Building2, Wallet, CalendarClock, HeartHandshake] as const;
const processIcons = [CalendarCheck, Phone, Sparkles] as const;

const primaryButton =
  "inline-flex h-[52px] items-center justify-center gap-2 rounded-xl bg-cl-green px-6 text-[15px] font-semibold text-white shadow-lg shadow-cl-green/25 transition-colors hover:bg-cl-green-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green focus-visible:ring-offset-2";
const ghostDarkButton =
  "inline-flex h-[52px] items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 text-[15px] font-semibold text-white backdrop-blur transition-colors hover:bg-white hover:text-cl-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-cl-navy";
const outlineButton =
  "inline-flex h-[52px] items-center justify-center gap-2 rounded-xl border border-cl-line bg-white px-6 text-[15px] font-semibold text-cl-navy transition-colors hover:border-cl-green hover:text-cl-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green focus-visible:ring-offset-2";

function initialsOf(name: string) {
  return name
    .replace(/[^A-Za-z\s]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

const baseUrl = siteConfig.url.replace(/\/$/, "");

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${baseUrl}/cleaning#business`,
  name: cleaningConfig.name,
  description: cleaningConfig.description,
  url: `${baseUrl}/cleaning`,
  telephone: "+2348109152090",
  image: `${baseUrl}/images/cleaning/cleaning-team-abuja.jpg`,
  priceRange: "₦₦",
  areaServed: { "@type": "City", name: "Abuja" },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Abuja",
    addressRegion: "Federal Capital Territory",
    addressCountry: "NG",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "08:00",
      closes: "18:00",
    },
  ],
  sameAs: [
    cleaningConfig.socials.instagram,
    cleaningConfig.socials.facebook,
    cleaningConfig.socials.x,
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Cleaning, fumigation and pest control services in Abuja",
    itemListElement: cleaningServiceGroups.flatMap((group) =>
      group.services.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service.label,
          description: service.description,
          serviceType: group.name,
          areaServed: "Abuja, Nigeria",
        },
      })),
    ),
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: cleaningFaqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

export default function CleaningHomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero */}
      <section id="home" className="relative isolate overflow-hidden bg-cl-navy text-white">
        <Image
          src="/images/cleaning/residential-cleaning.jpg"
          alt="Beryl cleaning professionals refreshing a bright living room in Abuja"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[64%_45%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-cl-navy via-cl-navy/92 to-cl-navy/45 lg:to-cl-navy/10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-cl-navy/85 via-transparent to-cl-navy/35"
        />
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-28 pt-14 sm:px-7 sm:pt-16 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:px-8 lg:pb-32 lg:pt-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur sm:text-xs">
              <span className="size-1.5 rounded-full bg-cl-green-mint" aria-hidden="true" />
              Abuja&rsquo;s premium cleaning &amp; fumigation team
            </p>
            <h1 className="mt-6 max-w-2xl text-[clamp(2.75rem,7vw,4.9rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-white">
              One call <span className="text-cl-green-mint">cleans it all</span>&hellip;
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-8 text-white/85 sm:text-lg">
              Reliable residential and commercial cleaning, industrial cleaning, and fumigation
              &amp; pest control in Abuja &mdash; delivered by a trained team that treats your
              space like their own.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#book" className={primaryButton}>
                Book a Cleaning Service
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
              <a href={cleaningConfig.phoneHref} className={ghostDarkButton}>
                <Phone className="size-5" aria-hidden="true" />
                Call Us Now
              </a>
            </div>
            <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 pt-6 text-sm font-medium text-white/85">
              <li className="inline-flex items-center gap-2">
                <ShieldCheck className="size-4 text-cl-green-mint" aria-hidden="true" />
                Trained &amp; uniformed team
              </li>
              <li className="inline-flex items-center gap-2">
                <CalendarCheck className="size-4 text-cl-green-mint" aria-hidden="true" />
                Flexible scheduling
              </li>
              <li className="inline-flex items-center gap-2">
                <Sparkles className="size-4 text-cl-green-mint" aria-hidden="true" />
                Homes, offices &amp; industry
              </li>
            </ul>
          </div>

          <aside className="hidden w-full max-w-sm rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-xl lg:block lg:justify-self-end">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-cl-green text-white">
                <Phone className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">Fast booking. Real people.</p>
                <p className="text-xs text-white/70">Call or WhatsApp to book in minutes.</p>
              </div>
            </div>
            <a
              href={cleaningConfig.phoneHref}
              className="mt-5 block text-2xl font-extrabold tracking-tight text-white transition-colors hover:text-cl-green-mint"
            >
              {cleaningConfig.phoneDisplay}
            </a>
            <a
              href={cleaningWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1faa59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <WhatsAppIcon className="size-4" />
              Chat on WhatsApp
            </a>
            <div className="mt-4 flex items-center gap-2 border-t border-white/15 pt-4 text-xs text-white/70">
              <Clock className="size-4 text-cl-green-mint" aria-hidden="true" />
              {cleaningConfig.hours}
            </div>
          </aside>
        </div>
      </section>

      {/* What we clean strip */}
      <section aria-label="What we clean" className="relative z-10 -mt-14">
        <div className="mx-auto max-w-6xl px-5 sm:px-7 lg:px-8">
          <div className="grid gap-px overflow-hidden rounded-2xl border border-cl-line bg-cl-line shadow-[0_18px_50px_rgba(10,34,70,0.12)] sm:grid-cols-2 lg:grid-cols-4">
            {cleaningPillars.map((pillar, index) => {
              const Icon = pillarIcons[index];
              return (
                <div key={pillar.title} className="flex gap-4 bg-white p-5 sm:p-6">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-cl-green-soft text-cl-green">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-cl-navy">{pillar.title}</p>
                    <p className="mt-1 text-xs leading-5 text-cl-muted">{pillar.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Intro */}
      <section id="about" className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-7 lg:grid-cols-[1.02fr_0.98fr] lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cl-green">
              Abuja cleaning &amp; pest control
            </p>
            <h2 className="mt-3 max-w-xl text-[clamp(2rem,4.2vw,3rem)] font-extrabold leading-[1.08] text-cl-navy">
              Abuja&rsquo;s reliable cleaning and pest control team.
            </h2>
            <div className="mt-5 space-y-4 text-[15px] leading-7 text-cl-muted sm:text-base sm:leading-8">
              <p>
                A spotless space changes how you feel at home and how your business is seen.{" "}
                {cleaningConfig.name} brings hotel-standard care to homes, offices, shops,
                warehouses and industrial facilities across Abuja &mdash; with one dedicated team
                for routine cleaning, deep cleans, industrial work and pest control.
              </p>
              <p>
                From an apartment refresh to a full warehouse scrub-down or a discreet fumigation
                treatment, we arrive on time, fully equipped and focused on the details others
                miss. Our promise is simple:{" "}
                <span className="font-semibold text-cl-navy">One call cleans it all&hellip;</span>
              </p>
            </div>
            <ul className="mt-7 grid gap-3 sm:grid-cols-3">
              {["Upfront confirmation", "Trained & uniformed team", "Residential to industrial"].map(
                (item) => (
                  <li key={item} className="flex items-start gap-2 text-sm font-semibold text-cl-navy">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-cl-green" aria-hidden="true" />
                    {item}
                  </li>
                ),
              )}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#book" className={primaryButton}>
                Book a Cleaning Service
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
              <a
                href={cleaningWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={outlineButton}
              >
                <WhatsAppIcon className="size-4 text-cl-green" />
                WhatsApp us
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:mx-0">
            <div className="relative aspect-[4/3.2] overflow-hidden rounded-3xl shadow-xl">
              <Image
                src="/images/cleaning/kitchen-deep-cleaning.jpg"
                alt="A Beryl cleaner in a green uniform deep cleaning a kitchen extractor hood"
                fill
                sizes="(max-width: 1024px) 100vw, 46vw"
                className="object-cover object-[62%_50%]"
              />
            </div>
            <div className="absolute bottom-8 left-0 hidden w-44 overflow-hidden rounded-2xl border-4 border-white shadow-xl sm:block lg:-left-5 lg:w-52">
              <div className="relative aspect-[4/3]">
                <Image
                  src="/images/cleaning/industrial-pressure-washing.jpg"
                  alt="Beryl industrial cleaning team pressure-washing a loading bay"
                  fill
                  sizes="208px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="absolute -bottom-6 right-4 rounded-2xl border border-cl-line bg-white p-4 shadow-xl sm:right-6 sm:w-[270px]">
              <div className="flex items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-cl-green text-white">
                  <Sparkles className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-cl-navy">One call cleans it all&hellip;</p>
                  <p className="mt-0.5 text-xs leading-5 text-cl-muted">
                    Homes, offices &amp; industrial spaces across Abuja.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="border-y border-cl-line bg-cl-grey py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-7 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cl-green">What we clean</p>
            <h2 className="mt-3 text-[clamp(2rem,4.2vw,3rem)] font-extrabold leading-[1.08] text-cl-navy">
              Three services. One dependable team.
            </h2>
            <p className="mt-4 text-base leading-8 text-cl-muted">
              Whether it&rsquo;s a family home, a busy office or a warehouse floor, choose the
              service you need and we&rsquo;ll take it from there.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {cleaningServiceGroups.map((group, index) => {
              const Icon = groupIcons[index];
              return (
                <article
                  key={group.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-cl-line bg-white shadow-[0_10px_30px_rgba(10,34,70,0.05)]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-cl-grey">
                    <Image
                      src={group.image}
                      alt={group.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-cl-navy/55 via-transparent to-transparent"
                    />
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-cl-navy shadow-sm">
                      <Icon className="size-3.5 text-cl-green" aria-hidden="true" />
                      0{index + 1}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-cl-green">
                      {group.kicker}
                    </p>
                    <h3 className="mt-1.5 text-[1.5rem] font-extrabold leading-tight tracking-tight text-cl-navy">
                      {group.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-6 text-cl-muted">{group.summary}</p>
                    <ul className="mt-5 flex-1 space-y-3 border-t border-cl-line pt-5">
                      {group.services.map((service) => (
                        <li key={service.value} className="flex gap-2.5">
                          <CheckCircle2
                            className="mt-0.5 size-4 shrink-0 text-cl-green"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-sm font-semibold text-cl-navy">{service.label}</p>
                            <p className="mt-0.5 text-xs leading-5 text-cl-muted">
                              {service.description}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                    <ServiceBookButton
                      service={group.ctaService}
                      className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-cl-green bg-cl-green-soft px-4 text-sm font-semibold text-cl-green-dark transition-colors hover:bg-cl-green hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green focus-visible:ring-offset-2"
                    >
                      {group.ctaLabel}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </ServiceBookButton>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-8 text-center text-sm leading-7 text-cl-muted">
            Need a tailored plan or a mix of services?{" "}
            <a
              href={cleaningConfig.phoneHref}
              className="font-semibold text-cl-green-dark underline decoration-cl-green/40 underline-offset-4 hover:decoration-cl-green-dark"
            >
              Call {cleaningConfig.phoneDisplay}
            </a>{" "}
            or{" "}
            <a
              href={cleaningWhatsAppUrl("Hello Beryl Cleaning & Fumigation, I'd like a tailored cleaning plan for my space in Abuja.")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-cl-green-dark underline decoration-cl-green/40 underline-offset-4 hover:decoration-cl-green-dark"
            >
              message us on WhatsApp
            </a>{" "}
            and we&rsquo;ll put the right package together.
          </p>
        </div>
      </section>

      {/* Why choose us */}
      <section id="why-us" className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-7 lg:grid-cols-[0.98fr_1.02fr] lg:px-8">
          <div className="relative mx-auto w-full max-w-xl lg:mx-0">
            <div
              aria-hidden="true"
              className="absolute -bottom-5 -left-5 hidden h-full w-full rounded-3xl bg-cl-green-soft sm:block"
            />
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl shadow-xl">
              <Image
                src="/images/cleaning/cleaning-team-abuja.jpg"
                alt="The Beryl Cleaning & Fumigation team standing with their van and professional cleaning equipment"
                fill
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 left-4 right-4 rounded-2xl border border-cl-line bg-white p-4 shadow-xl sm:left-6 sm:right-auto sm:w-[320px]">
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-cl-green text-white">
                  <BadgeCheck className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-cl-navy">
                    Uniformed. Equipped. Accountable.
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-cl-muted">
                    Trained professionals who respect your space and your time.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cl-green">Why choose Beryl</p>
            <h2 className="mt-3 max-w-xl text-[clamp(2rem,4.2vw,3rem)] font-extrabold leading-[1.08] text-cl-navy">
              Care you can see. Results you can feel.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-8 text-cl-muted">
              We built {cleaningConfig.shortName} around the things clients tell us matter most:
              people who show up on time, equipment that does the job properly, and a finish that
              speaks for itself.
            </p>
            <div className="mt-8 grid gap-x-6 gap-y-6 sm:grid-cols-2">
              {cleaningReasons.map((reason, index) => {
                const Icon = reasonIcons[index];
                return (
                  <div key={reason.title}>
                    <span className="flex size-11 items-center justify-center rounded-xl bg-cl-green-soft text-cl-green">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 text-base font-bold text-cl-navy">{reason.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-cl-muted">{reason.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="relative overflow-hidden bg-cl-navy py-16 text-white sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full bg-cl-green/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 size-[380px] rounded-full bg-cl-green/15 blur-3xl"
        />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-7 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cl-green-mint">How it works</p>
            <h2 className="mt-3 text-[clamp(2rem,4.2vw,3rem)] font-extrabold leading-[1.08] text-white">
              Booked in minutes. Cleaned to perfection.
            </h2>
            <p className="mt-4 text-base leading-8 text-white/75">
              No long forms or back-and-forth. Three simple steps stand between you and a
              spotless space.
            </p>
          </div>

          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {cleaningProcessSteps.map((step, index) => {
              const Icon = processIcons[index];
              return (
                <li
                  key={step.step}
                  className="relative rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm sm:p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-cl-green text-white">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="text-4xl font-extrabold tracking-tight text-white/15" aria-hidden="true">
                      {step.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold tracking-tight text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-white/70">{step.text}</p>
                </li>
              );
            })}
          </ol>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#book"
              className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-cl-green px-6 text-[15px] font-semibold text-white shadow-lg shadow-cl-green/25 transition-colors hover:bg-cl-green-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto"
            >
              Book a Cleaning Service
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a
              href={cleaningConfig.phoneHref}
              className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white hover:text-cl-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto"
            >
              <Phone className="size-5" aria-hidden="true" />
              Call Us Now
            </a>
          </div>
        </div>
      </section>

      {/* Booking */}
      <section id="book" className="bg-cl-grey py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-7 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cl-green">Book online</p>
            <h2 className="mt-3 text-[clamp(2rem,4.2vw,3rem)] font-extrabold leading-[1.08] text-cl-navy">
              Book a cleaning service in minutes.
            </h2>
            <p className="mt-4 text-base leading-8 text-cl-muted">
              Tell us what you need and when. We&rsquo;ll confirm your booking by call or WhatsApp.
            </p>
          </div>

          <div className="mt-10 grid overflow-hidden rounded-3xl border border-cl-line bg-white shadow-[0_24px_60px_rgba(10,34,70,0.1)] lg:grid-cols-[0.82fr_1.18fr]">
            <div className="relative overflow-hidden bg-cl-navy p-7 text-white sm:p-9 lg:p-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-cl-green/25 blur-3xl"
              />
              <div className="relative">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-cl-green-mint">
                  Let&rsquo;s get started
                </p>
                <h3 className="mt-3 text-[1.75rem] font-extrabold leading-tight tracking-tight text-white sm:text-[2rem]">
                  Let&rsquo;s get your space spotless.
                </h3>
                <p className="mt-3 text-sm leading-7 text-white/75">
                  One call cleans it all&hellip; Tell us about your space and we&rsquo;ll handle the
                  rest, from the first wipe to the final check.
                </p>

                <div className="mt-7 space-y-3">
                  <a
                    href={cleaningConfig.phoneHref}
                    className="flex items-center gap-4 rounded-2xl border border-white/12 bg-white/[0.06] p-4 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green-mint"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-cl-green text-white">
                      <Phone className="size-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/60">
                        Call us
                      </span>
                      <span className="mt-0.5 block text-base font-bold text-white">
                        {cleaningConfig.phoneDisplay}
                      </span>
                    </span>
                  </a>
                  <a
                    href={cleaningWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 rounded-2xl border border-white/12 bg-white/[0.06] p-4 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green-mint"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white">
                      <WhatsAppIcon className="size-5" />
                    </span>
                    <span>
                      <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-white/60">
                        WhatsApp
                      </span>
                      <span className="mt-0.5 block text-base font-bold text-white">
                        Chat with our booking team
                      </span>
                    </span>
                  </a>
                </div>

                <div className="mt-8 border-t border-white/15 pt-6">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/60">
                    What happens next
                  </p>
                  <ul className="mt-4 space-y-3">
                    {[
                      "We confirm the scope and price with you.",
                      "You pick a convenient date and time.",
                      "Our team arrives and gets to work.",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm leading-6 text-white/80">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-cl-green-mint" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 space-y-2.5 text-sm text-white/70">
                  <p className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 size-4 shrink-0 text-cl-green-mint" aria-hidden="true" />
                    {cleaningConfig.hours}
                  </p>
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-cl-green-mint" aria-hidden="true" />
                    Serving homes and businesses across Abuja and environs.
                  </p>
                </div>
              </div>
            </div>

            <CleaningBookingForm />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="reviews" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-7 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cl-green">Client stories</p>
            <h2 className="mt-3 text-[clamp(2rem,4.2vw,3rem)] font-extrabold leading-[1.08] text-cl-navy">
              Loved by homes and businesses across Abuja.
            </h2>
            <p className="mt-4 text-base leading-8 text-cl-muted">
              Real care and consistent results &mdash; here&rsquo;s what clients say about working
              with {cleaningConfig.shortName}.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {cleaningTestimonials.map((testimonial) => (
              <figure
                key={testimonial.name}
                className="flex flex-col rounded-2xl border border-cl-line bg-cl-grey/70 p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1" aria-label="Rated 5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        className="size-4 fill-[#f2a91f] text-[#f2a91f]"
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                  <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-cl-green-dark ring-1 ring-cl-line">
                    {testimonial.service}
                  </span>
                </div>
                <blockquote className="mt-5 flex-1 text-[15px] leading-7 text-cl-navy/85">
                  &ldquo;{testimonial.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-cl-line pt-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cl-green-soft text-sm font-bold text-cl-green-dark">
                    {initialsOf(testimonial.name)}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-cl-navy">{testimonial.name}</p>
                    <p className="text-xs text-cl-muted">{testimonial.area}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-y border-cl-line bg-cl-grey py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-7 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cl-green">FAQ</p>
            <h2 className="mt-3 max-w-md text-[clamp(2rem,4.2vw,3rem)] font-extrabold leading-[1.08] text-cl-navy">
              Questions? We&rsquo;ve got answers.
            </h2>
            <p className="mt-4 max-w-md text-base leading-8 text-cl-muted">
              Everything you need to know before booking your cleaning or fumigation service in
              Abuja.
            </p>
            <div className="mt-7 rounded-2xl border border-cl-line bg-white p-5">
              <p className="text-sm font-bold text-cl-navy">Still have a question?</p>
              <p className="mt-1.5 text-sm leading-6 text-cl-muted">
                Call or WhatsApp us and we&rsquo;ll be glad to help.
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
                <a
                  href={cleaningConfig.phoneHref}
                  className="inline-flex items-center gap-2 text-cl-navy transition-colors hover:text-cl-green"
                >
                  <Phone className="size-4 text-cl-green" aria-hidden="true" />
                  {cleaningConfig.phoneDisplay}
                </a>
                <a
                  href={cleaningWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-cl-green-dark transition-colors hover:text-cl-green"
                >
                  <WhatsAppIcon className="size-4" />
                  WhatsApp us
                </a>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {cleaningFaqs.map((faq, index) => (
              <details
                key={faq.question}
                open={index === 0}
                className="group rounded-2xl border border-cl-line bg-white px-5 py-4 open:shadow-sm sm:px-6"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 rounded-lg text-left text-[15px] font-bold text-cl-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green sm:text-base">
                  {faq.question}
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-cl-green-soft text-cl-green transition-transform group-open:rotate-45">
                    <Plus className="size-4" aria-hidden="true" />
                  </span>
                </summary>
                <p className="mt-3 pr-6 text-sm leading-7 text-cl-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & map */}
      <section id="contact" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-7 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-cl-green">Contact us</p>
              <h2 className="mt-3 max-w-lg text-[clamp(2rem,4.2vw,3rem)] font-extrabold leading-[1.08] text-cl-navy">
                Let&rsquo;s talk about your space.
              </h2>
              <p className="mt-4 max-w-lg text-base leading-8 text-cl-muted">
                Call, WhatsApp or send a booking request &mdash; a real person from our Abuja team
                will get back to you to confirm the details.
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <a
                  href={cleaningConfig.phoneHref}
                  className="group rounded-2xl border border-cl-line bg-cl-grey/70 p-5 transition-colors hover:border-cl-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-cl-green text-white">
                    <Phone className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-cl-muted">
                    Call us
                  </p>
                  <p className="mt-1 text-base font-bold text-cl-navy transition-colors group-hover:text-cl-green">
                    {cleaningConfig.phoneDisplay}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-cl-muted">Tap to call our booking line.</p>
                </a>

                <a
                  href={cleaningWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-2xl border border-cl-line bg-cl-grey/70 p-5 transition-colors hover:border-cl-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-[#25D366] text-white">
                    <WhatsAppIcon className="size-5" />
                  </span>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-cl-muted">
                    WhatsApp
                  </p>
                  <p className="mt-1 text-base font-bold text-cl-navy transition-colors group-hover:text-cl-green">
                    Chat with our team
                  </p>
                  <p className="mt-1 text-xs leading-5 text-cl-muted">
                    Send photos and details for a faster quote.
                  </p>
                </a>

                <div className="rounded-2xl border border-cl-line bg-cl-grey/70 p-5">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-cl-navy text-white">
                    <MapPin className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-cl-muted">
                    Service area
                  </p>
                  <p className="mt-1 text-base font-bold text-cl-navy">Abuja &amp; environs</p>
                  <p className="mt-1 text-xs leading-5 text-cl-muted">
                    Maitama, Asokoro, Wuse, Garki, Jabi, Utako, Gwarinpa, Lugbe, Kubwa, Apo,
                    Guzape and surrounding areas.
                  </p>
                </div>

                <div className="rounded-2xl border border-cl-line bg-cl-grey/70 p-5">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-cl-navy text-white">
                    <Clock className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-cl-muted">
                    Opening hours
                  </p>
                  <p className="mt-1 text-base font-bold text-cl-navy">Mon &ndash; Sat</p>
                  <p className="mt-1 text-xs leading-5 text-cl-muted">
                    8:00 AM &ndash; 6:00 PM. WhatsApp booking requests are welcome anytime.
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-cl-line bg-cl-grey shadow-sm">
              <div className="relative h-[360px] w-full sm:h-[420px] lg:h-[488px]">
                <iframe
                  title="Google Map showing Beryl Cleaning & Fumigation service area in Abuja, Nigeria"
                  src="https://www.google.com/maps?q=Abuja%2C%20Federal%20Capital%20Territory%2C%20Nigeria&z=11&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 h-full w-full border-0"
                />
              </div>
              <div className="flex flex-col gap-3 border-t border-cl-line bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-2 text-sm font-semibold text-cl-navy">
                  <MapPin className="size-4 shrink-0 text-cl-green" aria-hidden="true" />
                  Abuja, Federal Capital Territory, Nigeria
                </p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Abuja%2C+Federal+Capital+Territory%2C+Nigeria"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-cl-green-dark underline-offset-4 hover:underline"
                >
                  Open in Google Maps
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section aria-label="Book your cleaning service" className="bg-cl-grey px-5 pb-16 sm:px-7 sm:pb-20 lg:px-8">
        <div className="relative mx-auto grid max-w-6xl overflow-hidden rounded-3xl bg-cl-navy shadow-2xl lg:grid-cols-[1.1fr_0.9fr]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 -top-24 size-[360px] rounded-full bg-cl-green/25 blur-3xl"
          />
          <div className="relative p-8 sm:p-10 lg:p-14">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cl-green-mint">
              Ready for a cleaner space?
            </p>
            <h2 className="mt-3 max-w-xl text-[clamp(2.1rem,4.4vw,3.4rem)] font-extrabold leading-[1.05] text-white">
              One call cleans it all&hellip;
            </h2>
            <p className="mt-4 max-w-lg text-base leading-8 text-white/75">
              Homes, offices, warehouses and everything in between. Tell us what you need and our
              Abuja team will handle the rest &mdash; properly, and on time.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href="#book"
                className="inline-flex h-[52px] items-center justify-center gap-2 rounded-xl bg-cl-green px-6 text-[15px] font-semibold text-white shadow-lg shadow-cl-green/25 transition-colors hover:bg-cl-green-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Book a Cleaning Service
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
              <a
                href={cleaningConfig.phoneHref}
                className="inline-flex h-[52px] items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white hover:text-cl-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Phone className="size-5" aria-hidden="true" />
                Call Us Now
              </a>
            </div>
            <p className="mt-5 text-sm text-white/70">
              Or WhatsApp{" "}
              <a
                href={cleaningWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
              >
                {cleaningConfig.phoneDisplay}
              </a>{" "}
              &mdash; we reply with a clear quote and the next available date.
            </p>
          </div>
          <div className="relative min-h-[240px] lg:min-h-full">
            <Image
              src="/images/cleaning/industrial-floor-cleaning.jpg"
              alt="Beryl industrial cleaning team machine-scrubbing a warehouse floor"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-cl-navy/65 via-transparent to-transparent lg:bg-gradient-to-r lg:from-cl-navy lg:via-cl-navy/10 lg:to-transparent"
            />
          </div>
        </div>
      </section>
    </>
  );
}
