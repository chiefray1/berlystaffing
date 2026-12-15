import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, CheckCircle2, Home as HomeIcon, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { serviceAreas, siteConfig } from "@/lib/site";

export default function HomePage() {
  return (
    <>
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
              People-first staffing for homes and corporate communities, with opportunities across
              household support, beauty and wellness, and professional roles.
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
            staffing opportunities together for homes and corporate communities.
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
              <Link href={area.cta.href} className="mt-5 inline-flex items-center gap-2 text-[15px] font-medium text-[#0c2a6c] hover:text-[#0c2a6c]">
                {area.cta.label} <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Why Beryl / how it works */}
      <section className="section-pad border-y border-[#d8dfe7] bg-[#e7effb]">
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
                "Opportunities across household, beauty, wellness, and professional roles.",
                "A clear, respectful process for clients and candidates.",
                "Support that continues beyond the first introduction.",
              ].map((item) => (
                <li key={item} className="flex gap-3 text-[15px] leading-7 text-[#556175]">
                  <CheckCircle2 className="mt-1 h-5 w-5 flex-none text-[#0c2a6c]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="surface p-8 md:p-10">
            <p className="section-kicker">How Beryl works</p>
            <ol className="mt-2 space-y-7">
              {[
                { title: "Share your need", text: "Tell us the role you need to fill or the opportunity you’re looking for." },
                { title: "We match with care", text: "We review requirements, skills, and fit to connect the right people." },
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
            <div className="mt-8 rounded-2xl bg-[#e7effc] p-5 text-[14px] leading-7 text-[#556175]">
              <span className="inline-flex items-center gap-2 font-medium text-[#0c2a6c]"><Sparkles className="h-4 w-4" /> Built for real staffing needs</span>
              <p className="mt-2">From first enquiry to placement, Beryl keeps the process clear for households, organisations, and candidates.</p>
            </div>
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
              Tell Beryl whether you&rsquo;re looking for staffing support or a new opportunity.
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
