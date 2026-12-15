import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JobListings } from "@/components/website/job-listings";
import { listPublicJobs } from "@/lib/services/public-jobs";

export const metadata: Metadata = {
  title: "Job Listings",
  description: "Browse open household, beauty and wellness, and professional roles with Beryl Technology Ltd.",
};

export const dynamic = "force-dynamic";

export default async function JobsPage() {
  const jobs = await listPublicJobs();

  return (
    <>
      <section className="relative overflow-hidden border-b border-[#d8dfe7] bg-[#0c2a6c]">
        <div className="absolute inset-0">
          <Image
            src="/images/corporate-team.jpg"
            alt="Beryl professionals collaborating in a bright office"
            fill
            priority
            className="object-cover object-[center_35%]"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[#0c2a6c]/70" />
        </div>
        <div className="container-shell relative py-16 lg:py-24">
          <div className="max-w-[680px]">
            <p className="section-kicker">Job listings</p>
            <h1 className="font-display text-[clamp(2.5rem,5.6vw,4.4rem)] leading-[1.05] tracking-[-0.03em] text-[#0a1628]">
              Find work that fits your life.
            </h1>
            <p className="mt-6 max-w-[600px] text-[18px] leading-8 text-[#556175]">
              Explore current openings across household support, beauty and wellness, and professional roles.
              Every application is reviewed by a real person.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><a href="#open-roles">Browse open roles</a></Button>
              <Button asChild variant="outline" size="lg" className="border-[#fafcfe]/50 bg-[#f9fbfe]/95 text-[#0a1628] hover:bg-white">
                <Link href="/staff/register">Register as staff <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="bg-white/50 backdrop-blur-sm">
                <Link href="/staffing-request">Need to hire? Request staff</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="open-roles" className="section-pad scroll-mt-24 bg-[#f9fbfe]">
        <div className="container-shell">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="section-kicker">Current opportunities</p>
              <h2 className="section-title">Open roles at Beryl.</h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-[#556175]">
              Published roles update automatically from the Beryl careers database.
            </p>
          </div>
          <div className="mt-8">
            <JobListings jobs={jobs} />
          </div>
        </div>
      </section>

      <section className="border-t border-[#d8dfe7] bg-white">
        <div className="container-shell grid gap-8 py-14 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="section-kicker">For clients</p>
            <h2 className="font-display text-[clamp(1.9rem,3.6vw,2.8rem)] leading-tight text-[#0a1628]">Need staff for a home or organisation?</h2>
            <p className="mt-3 max-w-[620px] text-[16px] leading-7 text-[#556175]">
              Share the role, location, and timing. Beryl will review your request, search for suitable candidates,
              and support the placement from first introduction to deployment.
            </p>
          </div>
          <Button asChild size="lg"><Link href="/staffing-request">Send a staffing request</Link></Button>
        </div>
      </section>
    </>
  );
}
