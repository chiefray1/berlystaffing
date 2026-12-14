import type { PublicJob } from "@/lib/services/public-jobs";

/**
 * Client-safe display helpers for public job data.
 * Kept separate from the server-only job service so client components never
 * pull filesystem or Supabase admin code into the browser bundle.
 */
export function formatSalary(job: PublicJob): string | null {
  if (!job.salaryPublic) return null;
  const currency = job.salaryCurrency || "NGN";
  const fmt = (n: number) => `${currency} ${n.toLocaleString("en-NG")}`;
  if (job.salaryMin && job.salaryMax) return `${fmt(job.salaryMin)} – ${fmt(job.salaryMax)}`;
  if (job.salaryMin) return `From ${fmt(job.salaryMin)}`;
  if (job.salaryMax) return `Up to ${fmt(job.salaryMax)}`;
  return null;
}
