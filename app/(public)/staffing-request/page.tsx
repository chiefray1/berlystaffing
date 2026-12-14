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
      <section className="relative overflow-hidden border-b border-[#e8e2da] bg-[#efe9e1]">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-home-staffing.jpg"
            alt="A Beryl coordinator reviewing staffing requirements with a client"
            fill
            priority
            className="object-cover object-[center_40%]"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(251,248,244,0.96)_0%,rgba(251,248,244,0.88)_38%,rgba(251,248,244,0.4)_72%,rgba(251,248,244,0.2)_100%)]" />
        </div>
        <div className="container-shell relative py-16 lg:py-24">
          <div className="max-w-[680px]">
            <p className="section-kicker">Client staffing request</p>
            <h1 className="font-display text-[clamp(2.5rem,5.6vw,4.4rem)] leading-[1.05] tracking-[-0.03em] text-[#223332]">
              Tell us who you need.
            </h1>
            <p className="mt-6 max-w-[600px] text-[18px] leading-8 text-[#5f6d6a]">
              For homes, organisations, beauty businesses, and hospitality teams. Share the role and requirements,
              and a Beryl coordinator will guide you from enquiry to placement.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-[#5f6d6a]">
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#4f7a73]" /> Vetted, referenced candidates</span>
              <a href={siteConfig.phoneHref} className="inline-flex items-center gap-2"><Phone className="h-4 w-4 text-[#4f7a73]" /> {siteConfig.phone}</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#fbf8f4]">
        <div className="container-shell grid gap-8 lg:grid-cols-[1.35fr_0.75fr]">
          <StaffingRequestForm positions={positions} />

          <aside className="h-fit space-y-5 lg:sticky lg:top-24">
            <div className="surface p-6">
              <h2 className="text-lg font-semibold text-[#243332]">How your request moves forward</h2>
              <ol className="mt-4 space-y-4">
                {[
                  { title: "Request received", text: "You get a reference number and an acknowledgement." },
                  { title: "Requirements review", text: "A coordinator confirms the role, timing, and budget." },
                  { title: "Candidate search", text: "We screen and shortlist candidates against your needs." },
                  { title: "Profiles shared", text: "You review shortlisted profiles with candidate consent." },
                  { title: "Placement & support", text: "We support interviews, onboarding, and deployment." },
                ].map((step, i) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-[#e6efec] text-xs font-semibold text-[#3f615c]">{i + 1}</span>
                    <div>
                      <p className="text-sm font-medium text-[#31403e]">{step.title}</p>
                      <p className="mt-0.5 text-sm leading-6 text-[#667472]">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="surface bg-[#f7f4ef] p-6">
              <h2 className="text-lg font-semibold text-[#243332]">Prefer to talk it through?</h2>
              <p className="mt-2 text-sm leading-6 text-[#667472]">
                Call or email Beryl and we will help you shape the role before you submit a request.
              </p>
              <a href={siteConfig.phoneHref} className="mt-4 block text-sm font-medium text-[#2f5d57] hover:text-[#23413d]">{siteConfig.phone}</a>
              <a href={siteConfig.emailHref} className="mt-1 block break-words text-sm font-medium text-[#2f5d57] hover:text-[#23413d]">{siteConfig.email}</a>
              <Link href="/contact" className="mt-4 inline-flex text-sm text-[#556564] underline-offset-4 hover:underline">Or use the contact form</Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
