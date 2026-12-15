import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, HeartHandshake, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JobCard } from "@/components/website/job-listings";
import { listPublicJobs } from "@/lib/services/public-jobs";

export const metadata: Metadata = {
  title: "Careers",
  description: "Build your next chapter with Beryl Technology Ltd. Explore household, beauty and wellness, and professional roles.",
};

export const dynamic = "force-dynamic";

const values = [
  { icon: HeartHandshake, title: "People first", text: "We treat candidates and clients with the same care and respect we expect for ourselves." },
  { icon: TrendingUp, title: "Room to grow", text: "We look for potential, invest in training, and celebrate people who grow with us." },
  { icon: Sparkles, title: "Work that matters", text: "Every placement helps a home or organisation run better and a person build a future." },
];

export default async function CareersPage() {
  const jobs = await listPublicJobs();
  const featured = jobs.slice(0, 6);

  return (
    <>
      <section className="relative overflow-hidden border-b border-[#d8dfe7] bg-[#0c2a6c]">
        <div className="absolute inset-0">
          <Image
            src="/images/corporate-team.jpg"
            alt="A candidate meeting a Beryl recruiter"
            fill
            priority
            className="object-cover object-[center_35%]"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[#0c2a6c]/70" />
        </div>
        <div className="container-shell relative py-16 lg:py-24">
          <div className="max-w-[680px]">
            <p className="section-kicker">Careers at Beryl</p>
            <h1 className="font-display text-[clamp(2.6rem,6vw,4.6rem)] leading-[1.04] tracking-[-0.03em] text-[#0a1628]">
              We are hiring.
            </h1>
            <p className="mt-6 max-w-[620px] text-[18px] leading-8 text-[#556175]">
              Join a professional team that believes good work starts with the right people. Explore opportunities
              across household support, beauty and wellness, and corporate roles.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><a href="#current-openings">See open positions</a></Button>
              <Button asChild variant="outline" size="lg" className="border-[#fafcfe]/50 bg-[#f9fbfe]/95 text-[#0a1628] hover:bg-white">
                <Link href="/staff/register">Register as staff <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="bg-white/50 backdrop-blur-sm">
                <Link href="/jobs">Browse all roles</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-shell grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="section-kicker">Why join Beryl</p>
            <h2 className="section-title">A place to do good work and keep growing.</h2>
            <p className="section-lead mt-5">
              We are building a staffing company that people are proud to work with. That starts with how we treat
              our own team and every candidate who comes through our doors.
            </p>
          </div>
          <div className="grid gap-4">
            {values.map((value) => (
              <div key={value.title} className="surface flex gap-4 p-5">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[#e7effb] text-[#0c2a6c]">
                  <value.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-[#0a1628]">{value.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#556175]">{value.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="current-openings" className="section-pad scroll-mt-24 border-y border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="section-kicker">Current opportunities</p>
              <h2 className="section-title">Open positions</h2>
            </div>
            <Link href="/jobs" className="text-[15px] font-medium text-[#0c2a6c] hover:text-[#0c2a6c] inline-flex items-center gap-2">
              View all roles <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {featured.map((job) => <JobCard key={`${job.id}-${job.slug}`} job={job} />)}
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell grid gap-10 rounded-[28px] border border-[#d8dfe7] bg-white p-8 md:p-12 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="section-kicker">Not sure where you fit?</p>
            <h2 className="section-title max-w-[700px]">Send a general application.</h2>
            <p className="section-lead mt-5">
              Complete our Staff Registration Form to tell us about your experience and the kind of role you are
              looking for. We will keep your details in our candidate database and contact you when a match comes up.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/staff/register">Register as staff</Link></Button>
            <Button asChild variant="outline" size="lg"><Link href="/jobs">Browse roles</Link></Button>
            <Button asChild variant="outline" size="lg"><Link href="/contact">Talk to Beryl</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
