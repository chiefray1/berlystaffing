import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Award,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SkillsGallery } from "@/components/website/skills-gallery";
import { trainingProgrammePillars } from "@/lib/content/domestic-staff-training";
import { serviceAreas, siteConfig } from "@/lib/site";

const trainingIcons = [GraduationCap, ShieldCheck, Award] as const;

export const metadata: Metadata = {
  title: "Domestic Staffing Services",
  description: "Explore Beryl staffing opportunities across household support, beauty and wellness, and professional roles for corporate communities.",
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

      <section className="section-pad border-t border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
            <div>
              <p className="section-kicker">Training, verification &amp; certification</p>
              <h2 className="section-title max-w-[620px]">
                Trained, verified, and certified before deployment.
              </h2>
            </div>
            <p className="section-lead lg:justify-self-end">
              Beryl trains domestic staff for professional home service, verifies their background
              and medical fitness, and certifies them before they join a household.
            </p>
          </div>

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
