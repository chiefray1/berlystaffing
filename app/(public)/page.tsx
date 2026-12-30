import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BriefcaseBusiness,
  CheckCircle2,
  GraduationCap,
  Home as HomeIcon,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EntryModal } from "@/components/website/entry-modal";
import { SkillsGallery } from "@/components/website/skills-gallery";
import { serviceAreas, siteConfig } from "@/lib/site";
import {
  cleaningServices,
  domesticAssurances,
  domesticRoles,
  laundryServices,
} from "@/lib/content/domestic-services";
import { trainingProgrammePillars } from "@/lib/content/domestic-staff-training";
import { cn } from "@/lib/utils";

const trainingIcons = [GraduationCap, ShieldCheck, Award] as const;

const moreServices = [
  {
    title: "Cleaning & Fumigation",
    href: "/services#cleaning",
    image: "/images/posters/beryl-cleaning-services.jpg",
    position: "object-[50%_42%]",
    text: "Professional cleaning for homes, offices and commercial spaces, from deep cleaning to fumigation.",
    items: cleaningServices.slice(0, 4).map((service) => service.name),
    cta: "See cleaning services",
  },
  {
    title: "Laundry Services",
    href: "/services#laundry",
    image: "/images/posters/beryl-laundry-services.jpg",
    position: "object-[50%_38%]",
    text: "Clean clothes, better living. Beryl handles residential, commercial and industrial laundry with care.",
    items: laundryServices.map((service) => service.name),
    cta: "See laundry services",
  },
  {
    title: "Training in your estate",
    href: "/services/domestic-staff-training",
    image: "/images/posters/beryl-staff-academy-training.jpg",
    position: "object-[50%_36%]",
    text: "Group domestic staff training hosted in your estate — practical, role-focused and certificate-backed.",
    items: ["Housekeepers, Maids, Nannies", "Etiquette, Hygiene, Safety", "Customer care & Communication"],
    cta: "Explore training",
  },
] as const;

export default function HomePage() {
  return (
    <>
      <EntryModal />
      {/* Hero */}
      <section className="relative isolate flex min-h-[510px] items-center overflow-hidden border-b border-[#d8dfe7] bg-[#0c2a6c] sm:min-h-[590px]">
        <Image
          src="/images/hero-home-staffing.jpg"
          alt=""
          aria-hidden="true"
          fill
          priority
          className="-z-20 size-full object-cover object-[25%_42%] sm:object-[62%_42%]"
          sizes="100vw"
        />
        <div className="absolute inset-0 -z-10 bg-[#0c2a6c]/70" aria-hidden="true" />
        <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-7 sm:py-20 lg:px-10">
          <div className="max-w-3xl">
            <p className="section-kicker">{siteConfig.name}</p>
            <h1 className="mt-5 max-w-2xl font-display text-4xl leading-tight sm:text-5xl md:text-6xl">
              The right people, where they matter most.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-[#fafcfe]/85">
              Beryl Technology Ltd. trains, verifies and certifies domestic staff for homes and
              corporate communities, alongside beauty and wellness staffing, cleaning, laundry,
              and professional roles.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/services">Explore staffing services <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-[#fafcfe]/50 bg-[#f9fbfe]/95 text-[#0a1628] hover:bg-white">
                <Link href="/staff/register">Register as staff</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-[#fafcfe]/50 bg-[#f9fbfe]/95 text-[#0a1628] hover:bg-white">
                <Link href="/clients/register">Register as a client</Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#fafcfe]/30 pt-5 text-sm font-semibold text-[#fafcfe]/85">
              <span className="inline-flex items-center gap-2"><GraduationCap className="size-4 text-[#fafcfe]" /> Domestic staff training</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-[#fafcfe]" /> Verification</span>
              <span className="inline-flex items-center gap-2"><Award className="size-4 text-[#fafcfe]" /> Certification</span>
              <span className="inline-flex items-center gap-2"><HomeIcon className="size-4 text-[#fafcfe]" /> For homes</span>
              <span className="inline-flex items-center gap-2"><BriefcaseBusiness className="size-4 text-[#fafcfe]" /> For corporate communities</span>
            </div>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
          <div>
            <p className="section-kicker">Staffing with purpose</p>
            <h2 className="section-title max-w-[620px]">Good work starts with the right people.</h2>
          </div>
          <p className="section-lead lg:justify-self-end">
            {siteConfig.name} is a Human Capital Development Management Company. We bring people and
            staffing opportunities together for homes and corporate communities, and we prepare
            domestic staff through training, verification and certification before deployment.
          </p>
        </div>

        <div className="container-shell mt-14 grid gap-8 md:grid-cols-3">
          {serviceAreas.map((area) => (
            <article key={area.slug} className="group">
              <Link href={`/services/${area.slug}`} className="block overflow-hidden rounded-[18px] border border-[#d8dfe7] bg-[#e7effb]">
                <div className="relative aspect-[4/3.4] overflow-hidden">
                  <Image
                    src={area.image}
                    alt={area.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                </div>
              </Link>
              <p className="mt-5 text-[12px] font-semibold tracking-[0.14em] text-[#556175] uppercase">
                {area.slug === "household-staffing" ? "Household support" : area.slug === "beauty-wellness-staffing" ? "Beauty & wellness" : "Professional roles"}
              </p>
              <h3 className="mt-3 font-display text-[2rem] leading-[1.15] text-[#0a1628]">{area.short}</h3>
              <p className="mt-3 max-w-[340px] text-[15px] leading-7 text-[#556175]">{area.description}</p>
              <Link href={area.cta.href} className="mt-5 inline-flex items-center gap-2 text-[15px] font-medium text-[#0c2a6c] hover:text-[#0a1628]">
                {area.cta.label} <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Domestic staff */}
      <section className="section-pad border-t border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="relative mx-auto w-full max-w-[480px] overflow-hidden rounded-[22px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]">
            <Image
              src="/images/posters/beryl-domestic-support-poster.jpg"
              alt="Beryl Domestic Services poster: professional domestic support for the home you love — housekeepers and maids, cooks and chefs, nannies, and more."
              width={719}
              height={1080}
              className="h-auto w-full"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </div>
          <div>
            <p className="section-kicker">Domestic staffing</p>
            <h2 className="section-title max-w-[540px]">Domestic staff for every corner of the home.</h2>
            <p className="section-lead mt-5">
              From maids and nannies to cooks, drivers, gardeners and home managers, Beryl recruits
              dependable people for the roles that keep a home running well.
            </p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {domesticRoles.map((role) => (
                <li
                  key={role}
                  className="flex items-center gap-3 rounded-md border border-[#d8dfe7] bg-[#fdfeff] px-4 py-3 text-[15px] font-medium text-[#0a1628]"
                >
                  <CheckCircle2 className="h-4 w-4 flex-none text-[#0c2a6c]" />
                  {role}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-2">
              {domesticAssurances.map((item) => (
                <span
                  key={item}
                  className="rounded-md border border-[#d8dfe7] bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#0c2a6c]"
                >
                  {item}
                </span>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/staffing-request">Request domestic staff</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/services/household-staffing">Household staffing</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Training, verification & certification */}
      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="section-kicker">Training, verification &amp; certification</p>
            <h2 className="section-title max-w-[560px]">Trained, verified and certified before deployment.</h2>
            <p className="section-lead mt-5">
              Beryl provides domestic staff training, verification and certification. We prepare
              staff for the standards of a professional home, confirm their identity, references
              and medical fitness, and certify them before they join a household or organisation.
            </p>
            <div className="mt-8 space-y-4">
              {trainingProgrammePillars.map((pillar, index) => {
                const Icon = trainingIcons[index];
                return (
                  <article key={pillar.slug} className="surface flex gap-4 p-5">
                    <span className="flex h-11 w-11 flex-none items-center justify-center rounded-md bg-[#e7effb] text-[#0c2a6c]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-[1.4rem] leading-snug text-[#0a1628]">
                        {pillar.title}
                      </h3>
                      <p className="mt-1 text-[15px] leading-7 text-[#556175]">{pillar.summary}</p>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/services/domestic-staff-training">
                  Explore training &amp; certification <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/staff/register">Register as staff</Link>
              </Button>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[440px] overflow-hidden rounded-[22px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]">
            <Image
              src="/images/posters/beryl-staff-academy-training.jpg"
              alt="Beryl Domestic Staff Academy poster for group domestic staff training hosted in your estate."
              width={719}
              height={1080}
              className="h-auto w-full"
              sizes="(max-width: 1024px) 100vw, 38vw"
            />
          </div>
        </div>
      </section>

      {/* More from Beryl: cleaning, laundry, estate training */}
      <section className="section-pad border-y border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
            <div>
              <p className="section-kicker">More from Beryl</p>
              <h2 className="section-title max-w-[620px]">Cleaning, laundry and training too.</h2>
            </div>
            <p className="section-lead lg:justify-self-end">
              Beyond staffing, Beryl Domestic Services supports homes and businesses with
              professional cleaning and fumigation, laundry services, and group staff training
              hosted in your estate.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {moreServices.map((service) => (
              <article
                key={service.title}
                className="flex flex-col overflow-hidden rounded-[18px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]"
              >
                <Link href={service.href} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#e7effb]">
                    <Image
                      src={service.image}
                      alt={`${service.title} by Beryl Domestic Services`}
                      fill
                      className={cn(
                        "object-cover transition-transform duration-500 group-hover:scale-[1.03]",
                        service.position,
                      )}
                      sizes="(max-width: 1024px) 100vw, 33vw"
                    />
                  </div>
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-[1.6rem] leading-snug text-[#0a1628]">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-7 text-[#556175]">{service.text}</p>
                  <ul className="mt-4 space-y-2">
                    {service.items.map((item) => (
                      <li key={item} className="flex gap-2.5 text-sm leading-6 text-[#556175]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-[#0c2a6c]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={service.href}
                    className="mt-6 inline-flex items-center gap-2 text-[15px] font-medium text-[#0c2a6c] hover:text-[#0a1628]"
                  >
                    {service.cta} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Why Beryl / how it works */}
      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell grid gap-14 lg:grid-cols-2 lg:items-start">
          <div>
            <p className="section-kicker">Why choose Beryl</p>
            <h2 className="section-title max-w-[540px]">A thoughtful approach to staffing.</h2>
            <p className="section-lead mt-6">
              We take time to understand the people behind every role, so homes and organisations can
              find support they can trust, and candidates can find work that fits.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                "People-first matching for homes and corporate communities.",
                "Domestic staff trained, verified and certified before deployment.",
                "Opportunities across household, beauty, wellness, and professional roles.",
                "Support that continues beyond the first placement.",
              ].map((item) => (
                <li key={item} className="flex gap-3 text-[15px] leading-7 text-[#556175]">
                  <CheckCircle2 className="mt-1 h-5 w-5 flex-none text-[#0c2a6c]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="relative mt-8 overflow-hidden rounded-[18px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]">
              <Image
                src="/images/posters/beryl-brand-overview.jpg"
                alt="Beryl Domestic Services brand poster — trust, training, placement and support. Because people matter."
                width={1080}
                height={900}
                className="h-auto w-full"
                sizes="(max-width: 1024px) 100vw, 48vw"
              />
            </div>
          </div>
          <div className="surface p-8 md:p-10">
            <p className="section-kicker">How Beryl works</p>
            <ol className="mt-2 space-y-7">
              {[
                { title: "Share your need", text: "Tell us the role you need to fill or the opportunity you’re looking for." },
                { title: "We match with care", text: "We review requirements, skills, and fit, and prepare staff through training, verification and certification." },
                { title: "Support that lasts", text: "We stay involved as placements begin and working relationships grow." },
              ].map((step, i) => (
                <li key={step.title} className="flex gap-5">
                  <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-[#e7effb] font-semibold text-[#0c2a6c]">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-[1.1rem] font-semibold text-[#0a1628]">{step.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-7 text-[#556175]">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-8 rounded-xl bg-[#e7effc] p-5 text-[14px] leading-7 text-[#556175]">
              <span className="inline-flex items-center gap-2 font-medium text-[#0c2a6c]"><Sparkles className="h-4 w-4" /> Built for real staffing needs</span>
              <p className="mt-2">From first enquiry to placement, Beryl keeps the process clear for households, organisations, and candidates.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Skills gallery */}
      <section className="section-pad border-y border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
            <div>
              <p className="section-kicker">Roles we place</p>
              <h2 className="section-title max-w-[620px]">Skilled people for every role.</h2>
            </div>
            <p className="section-lead lg:justify-self-end">
              Cleaners, housekeepers, nannies, caregivers, chefs, drivers, gardeners, security
              guards, butlers, personal assistants and house managers&mdash;each role is matched
              with care and supported by Beryl&rsquo;s training, verification and certification.
            </p>
          </div>
          <SkillsGallery className="mt-12" />
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/staffing-request">Request staff</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/services">See all services</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Careers CTA */}
      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell grid gap-10 rounded-[28px] border border-[#d8dfe7] bg-white p-8 md:p-12 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="section-kicker">Careers at Beryl</p>
            <h2 className="section-title max-w-[700px]">Your next opportunity could be here.</h2>
            <p className="section-lead mt-5">Explore current openings across household, beauty, and professional roles.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/staff/register">Register as staff</Link></Button>
            <Button asChild variant="outline" size="lg"><Link href="/careers">View open roles</Link></Button>
            <Button asChild variant="outline" size="lg"><Link href="/jobs">Apply now</Link></Button>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="border-t border-[#d8dfe7] bg-[#e7effc]">
        <div className="container-shell grid gap-8 py-16 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="section-kicker">Start a conversation</p>
            <h2 className="font-display text-[clamp(2rem,4vw,3.2rem)] leading-[1.1] text-[#0a1628]">Let&rsquo;s find the right next step.</h2>
            <p className="mt-4 max-w-[620px] text-[17px] leading-8 text-[#556175]">
              Tell Beryl whether you&rsquo;re looking for staffing support, cleaning, laundry, training or a new opportunity.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/contact">Contact Beryl</Link></Button>
            <Button asChild variant="outline" size="lg" className="bg-transparent"><Link href="/clients/register">Register as a client</Link></Button>
            <Button asChild variant="outline" size="lg" className="bg-transparent"><Link href="/staff/register">Register as staff</Link></Button>
            <Button asChild variant="outline" size="lg" className="bg-transparent"><a href={siteConfig.phoneHref}>Call Beryl</a></Button>
          </div>
        </div>
      </section>
    </>
  );
}
