"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, CalendarClock, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { jobHref } from "@/lib/jobs/href";
import { formatSalary } from "@/lib/jobs/format";
import type { PublicJob } from "@/lib/services/public-jobs";

const selectClass =
  "h-11 rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

export function JobCard({ job }: { job: PublicJob }) {
  const salary = formatSalary(job);
  return (
    <article className="surface flex h-full flex-col p-6 transition hover:border-[#c8d5d1] md:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Badge>{job.category || job.department || "Open role"}</Badge>
        {job.employmentType ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6a7a77]">
            <Briefcase className="h-3.5 w-3.5" /> {job.employmentType}
          </span>
        ) : null}
      </div>
      <h3 className="mt-4 font-display text-[1.7rem] leading-tight text-[#223332]">{job.title}</h3>
      {job.summary ? <p className="mt-3 text-[15px] leading-7 text-[#667472]">{job.summary}</p> : null}
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#6a7a77]">
        {job.location ? <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{job.location}</span> : null}
        {job.experienceLevel ? <span className="inline-flex items-center gap-1.5"><Briefcase className="h-4 w-4" />{job.experienceLevel}</span> : null}
        {job.deadline ? <span className="inline-flex items-center gap-1.5"><CalendarClock className="h-4 w-4" />Apply by {new Date(job.deadline).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}</span> : null}
      </div>
      {salary ? <p className="mt-3 text-sm font-medium text-[#3f615c]">{salary}</p> : null}
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#ebe5dd] pt-5">
        <Link href={jobHref(job)} className="inline-flex items-center gap-2 text-[15px] font-medium text-[#2f5d57] hover:text-[#23413d]">
          View role <ArrowRight className="h-4 w-4" />
        </Link>
        <Button asChild size="sm">
          <Link href={`${jobHref(job)}/apply`}>Apply</Link>
        </Button>
      </div>
    </article>
  );
}

export function JobListings({ jobs }: { jobs: PublicJob[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [type, setType] = useState("all");
  const [location, setLocation] = useState("all");

  const categories = useMemo(() => Array.from(new Set(jobs.map((j) => j.category || j.department).filter(Boolean))) as string[], [jobs]);
  const types = useMemo(() => Array.from(new Set(jobs.map((j) => j.employmentType).filter(Boolean))) as string[], [jobs]);
  const locations = useMemo(() => Array.from(new Set(jobs.map((j) => j.location).filter(Boolean))) as string[], [jobs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((job) => {
      if (category !== "all" && (job.category || job.department) !== category) return false;
      if (type !== "all" && job.employmentType !== type) return false;
      if (location !== "all" && job.location !== location) return false;
      if (!q) return true;
      return [job.title, job.summary, job.category, job.department, job.location, job.employmentType]
        .some((value) => String(value ?? "").toLowerCase().includes(q));
    });
  }, [jobs, query, category, type, location]);

  return (
    <div>
      <div className="rounded-2xl border border-[#e6e0d8] bg-white p-4 md:p-5">
        <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa5a2]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search roles, skills, or locations"
              className="h-11 pl-9"
              aria-label="Search open roles"
            />
          </div>
          <select aria-label="Filter by category" className={selectClass} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select aria-label="Filter by employment type" className={selectClass} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All employment types</option>
            {types.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <select aria-label="Filter by location" className={selectClass} value={location} onChange={(e) => setLocation(e.target.value)}>
            <option value="all">All locations</option>
            {locations.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <p className="mt-3 text-xs text-[#7a8683]">
          Showing {filtered.length} of {jobs.length} open {jobs.length === 1 ? "role" : "roles"}. Filters update as you type.
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-[#d9d3ca] bg-white p-12 text-center">
          <p className="font-display text-2xl text-[#223332]">No roles match those filters.</p>
          <p className="mt-2 text-sm text-[#667472]">Try a broader search, or send a general application and we will keep you in mind.</p>
          <Button asChild variant="outline" className="mt-6"><Link href="/contact">Contact Beryl</Link></Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((job) => <JobCard key={`${job.id}-${job.slug}`} job={job} />)}
        </div>
      )}
    </div>
  );
}
