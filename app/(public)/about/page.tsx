import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "About Beryl",
  description: "Learn about Beryl Technology Ltd., a people-first human capital development and staffing company serving homes and corporate communities.",
};

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell grid gap-10 py-16 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <p className="section-kicker">About Beryl</p>
            <h1 className="section-title max-w-[620px]">People at the centre of every placement.</h1>
            <p className="section-lead mt-6">
              {siteConfig.name} is a Human Capital Development Management Company. We connect
              dependable people with homes and corporate communities that need trusted support,
              beauty and wellness professionals, and skilled corporate talent.
            </p>
            <p className="mt-5 max-w-[620px] text-[15px] leading-8 text-[#556175]">
              Our work is guided by a simple belief: good work starts with the right people. We take
              a thoughtful, respectful approach to staffing&mdash;listening carefully, matching with care,
              and supporting both clients and candidates as they move forward.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild><Link href="/services">Explore our services</Link></Button>
              <Button asChild variant="outline"><Link href="/contact">Talk to Beryl</Link></Button>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[24px] border border-[#d8dfe7]">
            <div className="relative aspect-[4/4.5]">
              <Image
                src="/images/corporate-team.jpg"
                alt="Beryl staffing professionals in conversation"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell grid gap-12 lg:grid-cols-2">
          <div>
            <p className="section-kicker">What we do</p>
            <h2 className="section-title">Staffing support built around real needs.</h2>
            <p className="section-lead mt-6">
              We serve households looking for reliable home support, beauty and wellness businesses
              seeking skilled professionals, and organisations building strong teams.
            </p>
          </div>
          <div className="grid gap-5">
            {[
              { title: "Household staffing", text: "Personal assistants, house supervisors, and domestic support personnel who bring care and reliability into the home." },
              { title: "Beauty & wellness staffing", text: "Spa and salon coordinators, lash and brow technicians, and braiders with the skill to help clients feel their best." },
              { title: "Corporate & professional staffing", text: "Administrative, marketing, creative, and other professional roles for growing organisations." },
            ].map((item) => (
              <div key={item.title} className="surface p-6">
                <h3 className="text-lg font-semibold text-[#0a1628]">{item.title}</h3>
                <p className="mt-2 text-[15px] leading-7 text-[#556175]">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad border-t border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <p className="section-kicker">Beryl Domestic Services</p>
            <h2 className="section-title max-w-[560px]">
              More than staffing &mdash; a full domestic service.
            </h2>
            <p className="section-lead mt-5">
              Alongside trained, verified and certified domestic staff, Beryl Domestic Services
              provides professional cleaning and fumigation, residential, commercial and industrial
              laundry, and group staff training hosted in your estate.
            </p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                "Household staffing & outsourcing",
                "Deep, post-construction & upholstery cleaning",
                "Industrial & janitorial cleaning",
                "Fumigation & pest control",
                "Residential, commercial & industrial laundry",
                "Group domestic staff training & certification",
              ].map((item) => (
                <li key={item} className="flex gap-2.5 text-[15px] leading-7 text-[#556175]">
                  <CheckCircle2 className="mt-1 h-4 w-4 flex-none text-[#0c2a6c]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/services">Explore all services</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/contact">Contact Beryl</Link>
              </Button>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:items-start">
            <div className="overflow-hidden rounded-[18px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)] sm:col-span-2">
              <Image
                src="/images/posters/beryl-professional-care.jpg"
                alt="Beryl professional care poster: home support staff, nannies, cooks and chefs, drivers, caregivers, cleaning and housekeeping."
                width={1080}
                height={720}
                className="h-auto w-full"
                sizes="(max-width: 1024px) 100vw, 45vw"
              />
            </div>
            <div className="overflow-hidden rounded-[18px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]">
              <Image
                src="/images/posters/beryl-domestic-services-team.jpg"
                alt="Beryl Domestic Services team poster: carefully screened, professionally trained, reliable placement."
                width={900}
                height={1080}
                className="h-auto w-full"
                sizes="(max-width: 640px) 100vw, 25vw"
              />
            </div>
            <div className="overflow-hidden rounded-[18px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]">
              <Image
                src="/images/posters/beryl-brand-overview.jpg"
                alt="Beryl brand poster: trust, training, placement and support — because people matter."
                width={1080}
                height={900}
                className="h-auto w-full"
                sizes="(max-width: 640px) 100vw, 25vw"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad border-y border-[#d8dfe7] bg-white">
        <div className="container-shell max-w-[900px]">
          <p className="section-kicker">Our values</p>
          <h2 className="section-title">The principles that guide our work.</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {[
              { title: "People first", text: "We see the person behind every role and every request." },
              { title: "Trust and care", text: "We handle every relationship with respect, discretion, and professionalism." },
              { title: "Right fit", text: "We focus on matching skills, character, and needs—not just filling positions." },
              { title: "Growth", text: "We support candidates and clients as they grow, adapt, and succeed." },
            ].map((v) => (
              <div key={v.title} className="flex gap-4">
                <CheckCircle2 className="mt-1 h-5 w-5 flex-none text-[#0c2a6c]" />
                <div>
                  <h3 className="font-semibold text-[#0a1628]">{v.title}</h3>
                  <p className="mt-1 text-[15px] leading-7 text-[#556175]">{v.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#e7effc]">
        <div className="container-shell flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight text-[#0a1628]">Let’s work together.</h2>
            <p className="mt-3 text-[17px] leading-8 text-[#556175]">Whether you need support or you’re looking for your next role, we’re here to help.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/staffing-request">Request staff</Link></Button>
            <Button asChild variant="outline" size="lg" className="bg-transparent"><Link href="/staff/register">Register as staff</Link></Button>
            <Button asChild variant="outline" size="lg" className="bg-transparent"><Link href="/clients/register">Register as a client</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
