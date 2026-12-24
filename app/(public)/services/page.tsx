import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  GraduationCap,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SkillsGallery } from "@/components/website/skills-gallery";
import {
  cleaningServices,
  domesticAssurances,
  domesticRoles,
  domesticServicesPhoneNumbers,
  domesticSupportServices,
  laundryServices,
} from "@/lib/content/domestic-services";
import {
  estateTrainingProgramme,
  trainingProgrammePillars,
} from "@/lib/content/domestic-staff-training";
import { serviceAreas, siteConfig } from "@/lib/site";

const trainingIcons = [GraduationCap, ShieldCheck, Award] as const;

export const metadata: Metadata = {
  title: "Domestic Staffing & Services",
  description:
    "Explore Beryl staffing and domestic services: trained, verified and certified household staff, beauty and wellness roles, professional roles, cleaning, fumigation, laundry, and domestic staff training.",
};

export default function ServicesPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-[#d8dfe7] bg-[#0c2a6c]">
        <div className="absolute inset-0">
          <Image src="/images/corporate-team.jpg" alt="Staffing professionals discussing business and creative roles" fill priority className="object-cover object-center" sizes="100vw" />
          <div className="absolute inset-0 bg-[#0c2a6c]/70" />
        </div>
        <div className="container-shell relative flex min-h-[420px] items-center py-16">
          <div className="max-w-[640px]">
            <p className="section-kicker">Staffing services</p>
            <h1 className="mt-5 font-display text-[clamp(2.4rem,5.5vw,4.2rem)] leading-[1.06] tracking-[-0.03em] text-[#0a1628]">
              People and places,<br />brought together.
            </h1>
            <p className="mt-6 max-w-[560px] text-[17px] leading-8 text-[#556175]">
              Beryl Domestic Staffing Services supports homes and corporate communities with people-first staffing opportunities.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/staff/register">
                  Register as staff <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-[#fafcfe]/50 bg-[#f9fbfe]/95 text-[#0a1628] hover:bg-white"
              >
                <Link href="/staffing-request">Request staff</Link>
              </Button>
            </div>
            <p className="mt-5 text-sm text-[#fafcfe]/80">
              Looking for work?{" "}
              <Link href="/staff/register" className="font-semibold underline underline-offset-4">
                Register as staff
              </Link>{" "}
              and we will contact you when a role matches. Need to hire?{" "}
              <Link href="/clients/register" className="font-semibold underline underline-offset-4">
                Register as a client
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell">
          <p className="section-kicker">Areas of focus</p>
          <h2 className="section-title max-w-[720px]">Staffing support, centered on people.</h2>
          <p className="section-lead mt-5 max-w-[760px]">
            {siteConfig.name} is a Human Capital Development Management Company. These areas reflect the roles and communities featured by Beryl.
          </p>

          <div className="mt-14 space-y-14">
            {serviceAreas.map((area, idx) => (
              <div key={area.slug} className={"grid gap-8 lg:grid-cols-2 lg:items-center " + (idx % 2 === 1 ? "lg:[&>*:first-child]:order-2" : "")}>
                <div className="relative overflow-hidden rounded-[22px] border border-[#d8dfe7]">
                  <div className="relative aspect-[4/3.2]">
                    <Image src={area.image} alt={area.title} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
                  </div>
                </div>
                <div>
                  <p className="text-[12px] font-semibold tracking-[0.14em] text-[#556175] uppercase">
                    {area.slug === "household-staffing" ? "For homes" : area.slug === "beauty-wellness-staffing" ? "Beauty & wellness" : "For organisations"}
                  </p>
                  <h3 className="mt-3 font-display text-[2.2rem] leading-[1.15] text-[#0a1628]">
                    {area.slug === "household-staffing" ? "Household support and supervision" : area.slug === "beauty-wellness-staffing" ? "Beauty and wellness professionals" : "Corporate and creative roles"}
                  </h3>
                  <p className="mt-4 text-[16px] leading-8 text-[#556175]">
                    {area.slug === "household-staffing"
                      ? "Explore domestic staffing opportunities such as personal assistant and house supervisor roles. Contact Beryl to discuss the support your home is looking for."
                      : area.slug === "beauty-wellness-staffing"
                      ? "Beryl’s listed opportunities include spa and salon coordinators, lash and brow technicians, and seasoned braiders."
                      : "Beryl supports staffing for corporate communities, with professional opportunities including digital marketing and videography."}
                  </p>
                  <ul className="mt-5 grid gap-2 text-[15px] text-[#556175] sm:grid-cols-2">
                    {area.roles.map((r) => <li key={r} className="flex gap-2"><span className="mt-[9px] h-1.5 w-1.5 flex-none rounded-full bg-[#0c2a6c]" />{r}</li>)}
                  </ul>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <Button asChild>
                      <Link href={area.slug === "beauty-wellness-staffing" ? "/careers" : "/staffing-request"}>
                        {area.slug === "beauty-wellness-staffing" ? "View beauty roles" : area.slug === "household-staffing" ? "Ask about home staffing" : "Ask about corporate staffing"}
                      </Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link href="/staff/register">Register as staff</Link>
                    </Button>
                    <Link href={`/services/${area.slug}`} className="inline-flex items-center gap-2 self-center text-[15px] font-medium text-[#0c2a6c] hover:text-[#0c2a6c]">
                      Learn more <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="domestic-staff" className="section-pad border-t border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div className="relative mx-auto w-full max-w-[440px] overflow-hidden rounded-[22px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]">
            <Image
              src="/images/posters/beryl-domestic-support-poster.jpg"
              alt="Beryl Domestic Services poster: professional domestic support for the home you love — housekeepers and maids, cooks and chefs, nannies, and more."
              width={719}
              height={1080}
              className="h-auto w-full"
              sizes="(max-width: 1024px) 100vw, 42vw"
            />
          </div>
          <div>
            <p className="section-kicker">Domestic staff &amp; home services</p>
            <h2 className="section-title max-w-[560px]">
              All the help a home needs, in one trusted place.
            </h2>
            <p className="section-lead mt-5">
              From daily household support to specialist care, Beryl Domestic Services recruits,
              trains and deploys dependable people &mdash; and supports homes with cleaning,
              laundry and training too.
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
            <div className="mt-7 flex flex-wrap items-center gap-2">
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
                <Link href="/clients/register">Register as a client</Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="container-shell mt-14 grid gap-6 md:grid-cols-[0.9fr_1.1fr] md:items-center">
          <div className="relative overflow-hidden rounded-[18px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]">
            <Image
              src="/images/posters/beryl-professional-care.jpg"
              alt="Beryl professional care poster: home support staff, nannies, cooks and chefs, drivers, caregivers, cleaning and housekeeping."
              width={1080}
              height={720}
              className="h-auto w-full"
              sizes="(max-width: 768px) 100vw, 40vw"
            />
          </div>
          <div className="surface p-6 md:p-8">
            <p className="section-kicker">Our services at a glance</p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {domesticSupportServices.map((service) => (
                <li key={service} className="flex gap-2.5 text-[15px] leading-7 text-[#556175]">
                  <Sparkles className="mt-1 h-4 w-4 flex-none text-[#0c2a6c]" />
                  <span>{service}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-7 text-[#556175]">
              Call Beryl Domestic Services on{" "}
              <a href={`tel:${domesticServicesPhoneNumbers[0]}`} className="font-medium text-[#0c2a6c]">
                {domesticServicesPhoneNumbers[0]}
              </a>
              ,{" "}
              <a href={`tel:${domesticServicesPhoneNumbers[1]}`} className="font-medium text-[#0c2a6c]">
                {domesticServicesPhoneNumbers[1]}
              </a>{" "}
              or{" "}
              <a href={`tel:${domesticServicesPhoneNumbers[2]}`} className="font-medium text-[#0c2a6c]">
                {domesticServicesPhoneNumbers[2]}
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <section id="cleaning" className="section-pad border-t border-[#d8dfe7] bg-[#f9fbfe]">
        <div className="container-shell grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="section-kicker">Cleaning &amp; fumigation</p>
            <h2 className="section-title max-w-[560px]">
              A cleaner, healthier space &mdash; at home or at work.
            </h2>
            <p className="section-lead mt-5">
              Beryl&rsquo;s professional cleaning teams cover homes, offices and industrial
              premises, with fumigation to keep every space fresh and pest-free.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {cleaningServices.map((service) => (
                <article key={service.name} className="surface p-5">
                  <h3 className="font-display text-[1.35rem] leading-snug text-[#0a1628]">
                    {service.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-[#556175]">{service.text}</p>
                </article>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/contact">
                  Book a cleaning <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <a href={`tel:${domesticServicesPhoneNumbers[0]}`}>
                  <Phone className="h-4 w-4" /> Call {domesticServicesPhoneNumbers[0]}
                </a>
              </Button>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            <div className="relative mx-auto w-full max-w-[420px] overflow-hidden rounded-[22px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]">
              <Image
                src="/images/posters/beryl-cleaning-services.jpg"
                alt="Beryl cleaning services poster: deep cleaning, post construction cleaning, upholstery services, industrial cleaning, janitorial cleaning and fumigation."
                width={704}
                height={724}
                className="h-auto w-full"
                sizes="(max-width: 1024px) 50vw, 30vw"
              />
            </div>
            <div className="relative mx-auto w-full max-w-[420px] overflow-hidden rounded-[22px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]">
              <Image
                src="/images/posters/beryl-fumigation-cleaning-promo.jpg"
                alt="Beryl seasonal promotion poster: 40% discount on fumigation and cleaning services."
                width={1024}
                height={1024}
                className="h-auto w-full"
                sizes="(max-width: 1024px) 50vw, 30vw"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="laundry" className="section-pad border-t border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div className="relative mx-auto w-full max-w-[380px] overflow-hidden rounded-[22px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]">
            <Image
              src="/images/posters/beryl-laundry-services.jpg"
              alt="Beryl Laundry Services poster: residential, commercial and industrial laundry."
              width={720}
              height={1080}
              className="h-auto w-full"
              sizes="(max-width: 1024px) 100vw, 36vw"
            />
          </div>
          <div>
            <p className="section-kicker">Laundry services</p>
            <h2 className="section-title max-w-[560px]">
              Clean clothes, better living.
            </h2>
            <p className="section-lead mt-5">
              Beryl Laundry Services takes care of washing, drying and folding for households and
              organisations across Abuja.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {laundryServices.map((service) => (
                <article key={service.name} className="surface p-5">
                  <h3 className="font-display text-[1.35rem] leading-snug text-[#0a1628]">
                    {service.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-[#556175]">{service.text}</p>
                </article>
              ))}
            </div>
            <p className="mt-6 text-[15px] leading-7 text-[#556175]">
              Find Beryl Laundry Services at 23 Wole Soyinka Avenue, 2nd Avenue, Gwarinpa, Abuja.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/contact">
                  Book laundry service <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <a href={`tel:${domesticServicesPhoneNumbers[0]}`}>
                  <Phone className="h-4 w-4" /> Call {domesticServicesPhoneNumbers[0]}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad border-t border-[#d8dfe7] bg-[#f9fbfe]">
        <div className="container-shell grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="section-kicker">Training, verification &amp; certification</p>
            <h2 className="section-title max-w-[620px]">
              Trained, verified, and certified before deployment.
            </h2>
            <p className="section-lead mt-5">
              Beryl trains domestic staff for professional home service, verifies their background
              and medical fitness, and certifies them before they join a household.
            </p>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
            {trainingProgrammePillars.map((pillar, index) => {
              const Icon = trainingIcons[index];
              return (
                <article key={pillar.slug} className="surface p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-md bg-[#e7effb] text-[#0c2a6c]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-[1.5rem] leading-snug text-[#0a1628]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-7 text-[#556175]">{pillar.summary}</p>
                </article>
              );
            })}
            </div>
            <p className="mt-8 text-[15px] leading-7 text-[#556175]">
              <strong className="font-semibold text-[#0a1628]">
                {estateTrainingProgramme.title}:
              </strong>{" "}
              {estateTrainingProgramme.summary} Two-day intensive training with a certificate
              awarded. Venue: {estateTrainingProgramme.details[4].value}.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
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
          <div className="relative mx-auto w-full max-w-[420px] overflow-hidden rounded-[22px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]">
            <Image
              src="/images/posters/beryl-staff-academy-training.jpg"
              alt="Beryl Domestic Staff Academy poster for group domestic staff training hosted in your estate."
              width={719}
              height={1080}
              className="h-auto w-full"
              sizes="(max-width: 1024px) 100vw, 36vw"
            />
          </div>
        </div>
      </section>

      <section className="section-pad border-t border-[#d8dfe7] bg-[#f9fbfe]">
        <div className="container-shell">
          <p className="section-kicker">Skills we place</p>
          <h2 className="section-title max-w-[640px]">People for every corner of the home.</h2>
          <p className="section-lead mt-5 max-w-[760px]">
            From cleaners and housekeepers to chefs, drivers, caregivers, and house managers, Beryl
            places skilled staff across household and support roles.
          </p>
          <SkillsGallery className="mt-12" />
        </div>
      </section>

      <section className="border-t border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell flex flex-col items-start justify-between gap-8 py-16 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight text-[#0a1628]">Looking for your next opportunity?</h2>
            <p className="mt-3 text-[17px] leading-8 text-[#556175]">
              Register as staff so our recruiters can match you with household, beauty and wellness, or
              professional roles as they open up.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/staff/register">Register as staff</Link></Button>
            <Button asChild variant="outline" size="lg" className="bg-transparent"><Link href="/careers">Explore careers</Link></Button>
            <Button asChild variant="outline" size="lg" className="bg-transparent"><Link href="/staffing-request">Request staff</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
