import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Phone, ShieldCheck } from "lucide-react";
import { StaffingRequestForm } from "@/components/website/staffing-request-form";
import { listPublicJobs } from "@/lib/services/public-jobs";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Client Staffing Request",
  description: "Request household, beauty and wellness, or corporate staff from Beryl Technology Ltd.",
};

export const dynamic = "force-dynamic";

const commonRoles = [
  "Personal Assistant",
  "House Supervisor",
  "Domestic Support Personnel",
  "Spa Coordinator",
  "Salon Coordinator",
  "Lash and Brow Technician",
  "Professional Braider",
  "Digital Marketing Manager",
  "Videographer",
  "Administrative Professional",
];

export default async function StaffingRequestPage() {
  const jobs = await listPublicJobs();
  const positions = Array.from(new Set([...jobs.map((j) => j.title), ...commonRoles]));

  return (
    <>
      <section className="relative overflow-hidden border-b border-[#d8dfe7] bg-[#0c2a6c]">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-home-staffing.jpg"
            alt="A Beryl coordinator reviewing staffing requirements with a client"
            fill
            priority
            className="object-cover object-[center_40%]"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[#0c2a6c]/70" />
        </div>
        <div className="container-shell relative py-16 lg:py-24">
          <div className="max-w-[680px]">
            <p className="section-kicker">Client staffing request</p>
            <h1 className="font-display text-[clamp(2.5rem,5.6vw,4.4rem)] leading-[1.05] tracking-[-0.03em] text-[#0a1628]">
              Tell us who you need.
            </h1>
            <p className="mt-6 max-w-[600px] text-[18px] leading-8 text-[#556175]">
              For homes, organisations, beauty businesses, and hospitality teams. Share the role and requirements,
              and a Beryl coordinator will guide you from enquiry to placement.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-[#556175]">
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#0c2a6c]" /> Vetted, referenced candidates</span>
              <a href={siteConfig.phoneHref} className="inline-flex items-center gap-2"><Phone className="h-4 w-4 text-[#0c2a6c]" /> {siteConfig.phone}</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell grid gap-8 lg:grid-cols-[1.35fr_0.75fr]">
          <StaffingRequestForm positions={positions} />

          <aside className="h-fit space-y-5 lg:sticky lg:top-24">
            <div className="surface p-6">
              <h2 className="text-lg font-semibold text-[#0a1628]">How your request moves forward</h2>
              <ol className="mt-4 space-y-4">
                {[
                  { title: "Request received", text: "You get a reference number and an acknowledgement." },
                  { title: "Requirements review", text: "A coordinator confirms the role, timing, and budget." },
                  { title: "Candidate search", text: "We screen and shortlist candidates against your needs." },
                  { title: "Profiles shared", text: "You review shortlisted profiles with candidate consent." },
                  { title: "Placement & support", text: "We support interviews, onboarding, and deployment." },
                ].map((step, i) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-[#e7effb] text-xs font-semibold text-[#0c2a6c]">{i + 1}</span>
                    <div>
                      <p className="text-sm font-medium text-[#0a1628]">{step.title}</p>
                      <p className="mt-0.5 text-sm leading-6 text-[#556175]">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="surface overflow-hidden">
              <Image
                src="/images/posters/beryl-domestic-support-poster.jpg"
                alt="Beryl Domestic Services poster: professional domestic support for the home you love — housekeepers and maids, cooks and chefs, nannies, and more."
                width={719}
                height={1080}
                className="h-auto w-full"
                sizes="(max-width: 1024px) 100vw, 340px"
              />
            </div>
            <div className="surface bg-[#e7effc] p-6">
              <h2 className="text-lg font-semibold text-[#0a1628]">Prefer to talk it through?</h2>
              <p className="mt-2 text-sm leading-6 text-[#556175]">
                Call or email Beryl and we will help you shape the role before you submit a request.
              </p>
              <a href={siteConfig.phoneHref} className="mt-4 block text-sm font-medium text-[#0c2a6c] hover:text-[#0c2a6c]">{siteConfig.phone}</a>
              <a href={siteConfig.emailHref} className="mt-1 block break-words text-sm font-medium text-[#0c2a6c] hover:text-[#0c2a6c]">{siteConfig.email}</a>
              <Link href="/contact" className="mt-4 inline-flex text-sm text-[#556175] underline-offset-4 hover:underline">Or use the contact form</Link>
            </div>
            <div className="surface p-6">
              <h2 className="text-lg font-semibold text-[#0a1628]">New client registration</h2>
              <p className="mt-2 text-sm leading-6 text-[#556175]">
                Read our Client Standard Operating Procedure, tick the agreement box, and complete the
                full Client Registration Form.
              </p>
              <Link
                href="/clients/register"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#0c2a6c] underline-offset-4 hover:underline"
              >
                Client SOP &amp; registration form
              </Link>
            </div>
            <div className="surface p-6">
              <h2 className="text-lg font-semibold text-[#0a1628]">Looking for work instead?</h2>
              <p className="mt-2 text-sm leading-6 text-[#556175]">
                Register as staff so our recruiters can match you with household, beauty and wellness,
                or professional roles when they come up.
              </p>
              <Link
                href="/staff/register"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#0c2a6c] underline-offset-4 hover:underline"
              >
                Staff registration form
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
