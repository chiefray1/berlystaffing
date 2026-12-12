import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, ArrowRight, Briefcase } from "lucide-react";

export const metadata: Metadata = {
  title: "Careers",
  description: "Explore current openings at Beryl Technology Ltd. and apply for a role on our growing professional team.",
};

const openings = [
  { title: "Spa Coordinators", category: "Beauty & Wellness", type: "Full-time", location: "Nigeria", summary: "Coordinate daily spa operations and deliver a welcoming, professional client experience." },
  { title: "Salon Coordinator", category: "Beauty & Wellness", type: "Full-time", location: "Nigeria", summary: "Support salon schedules, client flow, and team coordination with care and professionalism." },
  { title: "Lash and Brow Tech", category: "Beauty & Wellness", type: "Full-time / Contract", location: "Nigeria", summary: "Provide skilled lash and brow services with attention to detail and client comfort." },
  { title: "Seasoned Braiders", category: "Beauty & Wellness", type: "Full-time / Contract", location: "Nigeria", summary: "Deliver high-quality braiding services for clients in a professional salon setting." },
  { title: "Digital Marketing Manager", category: "Corporate & Professional", type: "Full-time", location: "Nigeria", summary: "Lead digital marketing efforts to grow Beryl's reach and connect with clients and candidates." },
  { title: "Personal Assistant / House Supervisor", category: "Household Support", type: "Full-time", location: "Nigeria", summary: "Provide trusted household support and supervision with discretion and reliability." },
  { title: "Female Videographer", category: "Corporate & Professional", type: "Full-time / Contract", location: "Nigeria", summary: "Create engaging video content that tells the Beryl story across platforms." },
];

const perks = [
  "Be part of a growing and reputable brand",
  "Work in a professional and supportive environment",
  "Grow your career with opportunities for development",
];

export default function CareersPage() {
  return (
    <>
      <section className="border-b border-[#e8e2da] bg-[#f4efea]">
        <div className="container-shell py-16 lg:py-20">
          <p className="section-kicker">Careers at Beryl</p>
          <h1 className="font-display text-[clamp(2.6rem,6vw,4.5rem)] leading-[1.05] tracking-[-0.03em] text-[#223332]">We are hiring.</h1>
          <p className="mt-6 max-w-[640px] text-[18px] leading-8 text-[#5f6d6a]">
            Join our professional team and build your next chapter with Beryl Technology Ltd.
          </p>
          <div className="mt-8">
            <Button asChild size="lg"><Link href="/jobs#job-application">Apply now</Link></Button>
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#fbf8f4]">
        <div className="container-shell">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="section-kicker">Current opportunities</p>
              <h2 className="section-title">Open positions</h2>
            </div>
            <a href="mailto:beryldomestics@gmail.com" className="text-[15px] font-medium text-[#2f5d57] hover:text-[#23413d] inline-flex items-center gap-2">
              Ask about a role <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {openings.map((job) => (
              <article key={job.title} className="surface flex h-full flex-col p-6 md:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <Badge>{job.category}</Badge>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6a7a77]"><Clock className="h-3.5 w-3.5" />{job.type}</span>
                </div>
                <h3 className="mt-4 font-display text-[1.7rem] leading-tight text-[#223332]">{job.title}</h3>
                <p className="mt-3 text-[15px] leading-7 text-[#667472]">{job.summary}</p>
                <div className="mt-5 flex items-center gap-4 text-sm text-[#6a7a77]">
                  <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{job.location}</span>
                  <span className="inline-flex items-center gap-1.5"><Briefcase className="h-4 w-4" />Beryl Technology Ltd.</span>
                </div>
                <div className="mt-6 pt-5 border-t border-[#ebe5dd]">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/jobs?role=${encodeURIComponent(job.title)}#job-application`}>Apply for this role <ArrowRight className="h-4 w-4" /></Link>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad border-y border-[#e8e2da] bg-white">
        <div className="container-shell grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="section-kicker">Why join BTL?</p>
            <h2 className="section-title">A place to do good work and keep growing.</h2>
            <ul className="mt-8 space-y-4">
              {perks.map((perk) => (
                <li key={perk} className="flex gap-3 text-[16px] leading-7 text-[#556564]">
                  <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-[#4f7a73]" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="surface bg-[#f7f4ef] p-8 md:p-10">
            <h3 className="font-display text-[2rem] leading-tight text-[#223332]">Ready to apply?</h3>
            <p className="mt-3 text-[16px] leading-8 text-[#667472]">Choose an open role and send us your application. We review every application with care.</p>
            <Button asChild size="lg" className="mt-7"><Link href="/jobs#job-application">Start your application</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
