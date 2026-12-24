import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { SkillsGallery } from "@/components/website/skills-gallery";
import { CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Household Staffing",
  description:
    "Beryl connects households with trained, verified and certified domestic staff, including maids, nannies, cooks, chefs, butlers, gardeners, drivers, housekeepers, caregivers and home managers.",
};

const roles = [
  "Maids and housekeepers",
  "Nannies and child-care support",
  "Cooks, chefs and kitchen support",
  "Butlers, drivers and gardeners",
  "Cleaners and home support staff (HSS)",
  "Caregivers and home managers",
  "Personal assistants and house supervisors",
];
const whoFor = [{"title":"Busy households","text":"Families and individuals who need reliable, trustworthy day-to-day support at home."},{"title":"Homes needing supervision","text":"Households looking for an experienced house supervisor to coordinate home operations."},{"title":"Private clients","text":"Clients who value discretion, professionalism, and a good personal fit."}];

export default function Page() {
  return (
    <>
      <section className="border-b border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell grid gap-10 py-16 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <p className="section-kicker">For homes</p>
            <h1 className="section-title max-w-[620px]">Support for the everyday.</h1>
            <p className="section-lead mt-6">
              Beryl connects households with trained, verified and certified domestic staff for
              home-focused support &mdash; from housekeepers, maids and nannies to cooks, drivers,
              gardeners and home managers.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href="/staff/register">Register as staff</Link></Button>
              <Button asChild variant="outline" size="lg"><Link href="/staffing-request">Ask about home staffing</Link></Button>
              <Button asChild variant="outline" size="lg"><Link href="/services">See all services</Link></Button>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[24px] border border-[#d8dfe7]">
            <div className="relative aspect-[4/4.2]">
              <Image src="/images/hero-home-staffing.jpg" alt="Household Staffing" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" priority />
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell grid gap-12 lg:grid-cols-2">
          <div>
            <p className="section-kicker">Roles we support</p>
            <h2 className="section-title">The kind of people we place.</h2>
            <p className="section-lead mt-6">Every role is approached with care for the person doing the work and the people they support.</p>
            <ul className="mt-8 space-y-4">
              {roles.map((r) => (
                <li key={r} className="flex gap-3 text-[15px] leading-7 text-[#556175]">
                  <CheckCircle2 className="mt-1 h-5 w-5 flex-none text-[#0c2a6c]" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="surface p-8 md:p-10">
            <p className="section-kicker">Who this is for</p>
            <div className="mt-2 space-y-6">
              {whoFor.map((item) => (
                <div key={item.title}>
                  <h3 className="text-[1.1rem] font-semibold text-[#0a1628]">{item.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-7 text-[#556175]">{item.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 border-t border-[#d8dfe7] pt-6">
              <p className="text-[15px] leading-7 text-[#556175]">Need something specific? Beryl can discuss role requirements and tailor the search to your needs.</p>
              <Button asChild className="mt-5"><Link href="/contact">Talk to Beryl</Link></Button>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad border-t border-[#d8dfe7] bg-white">
        <div className="container-shell">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
            <div>
              <p className="section-kicker">Beryl Domestic Services</p>
              <h2 className="section-title max-w-[620px]">Help for every room, every routine.</h2>
            </div>
            <p className="section-lead lg:justify-self-end">
              Carefully screened, professionally trained and reliably placed. Beryl Domestic
              Services supports homes with staffing, cleaning, laundry and training.
            </p>
          </div>

          <div className="mt-12 grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                src: "/images/posters/beryl-domestic-services-team.jpg",
                alt: "Beryl Domestic Services team poster listing housekeepers, nannies, cooks, security, drivers and home managers.",
                width: 900,
                height: 1080,
              },
              {
                src: "/images/posters/beryl-nanny-childcare.jpg",
                alt: "Beryl nanny and child-care poster: carefully screened, professionally trained, trusted people.",
                width: 900,
                height: 1080,
              },
              {
                src: "/images/posters/beryl-domestic-staff-poster.jpg",
                alt: "Beryl Domestic Services poster: do you need a domestic staff? Maids, nannies, cooks, chefs, butlers, gardeners, housekeepers, cleaners, drivers and home managers.",
                width: 720,
                height: 1020,
              },
            ].map((poster) => (
              <div
                key={poster.src}
                className="overflow-hidden rounded-[18px] border border-[#d8dfe7] bg-[#f9fbfe] shadow-[0_1px_2px_rgba(10,22,40,0.04)]"
              >
                <Image
                  src={poster.src}
                  alt={poster.alt}
                  width={poster.width}
                  height={poster.height}
                  className="h-auto w-full"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/services#cleaning">Cleaning &amp; fumigation</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/services#laundry">Laundry services</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/services/domestic-staff-training">Staff training in your estate</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="section-pad border-t border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
            <div>
              <p className="section-kicker">Household skills we place</p>
              <h2 className="section-title max-w-[620px]">People for every corner of the home.</h2>
            </div>
            <p className="section-lead lg:justify-self-end">
              Cleaners, housekeepers, nannies, caregivers, chefs, drivers, gardeners, security
              guards, butlers, personal assistants, and house managers&mdash;each role is matched
              with care and supported by Beryl&rsquo;s training, verification, and certification.
            </p>
          </div>
          <SkillsGallery className="mt-12" />
          <div className="mt-8">
            <Button asChild variant="outline">
              <Link href="/services/domestic-staff-training">
                Training, verification &amp; certification
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="border-t border-[#d8dfe7] bg-[#e7effc]">
        <div className="container-shell flex flex-col items-start justify-between gap-8 py-16 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight text-[#0a1628]">Ready to take the next step?</h2>
            <p className="mt-3 text-[17px] leading-8 text-[#556175]">Tell us what you need, or register as staff and explore current openings.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/staff/register">Register as staff</Link></Button>
            <Button asChild variant="outline" size="lg" className="bg-transparent"><Link href="/staffing-request">Request staff</Link></Button>
            <Button asChild variant="outline" size="lg" className="bg-transparent"><Link href="/careers">See open roles</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
