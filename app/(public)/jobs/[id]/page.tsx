import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Briefcase, CalendarClock, MapPin, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatSalary } from "@/lib/jobs/format";
import { jobHref } from "@/lib/jobs/href";
import { getPublicJob, listPublicJobs } from "@/lib/services/public-jobs";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const job = await getPublicJob(id);
  return { title: job ? `${job.title} | Careers` : "Job not found" };
}

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await getPublicJob(id);
  if (!job) notFound();

  const all = await listPublicJobs();
  const related = all.filter((j) => j.slug !== job.slug && (j.category || j.department) === (job.category || job.department)).slice(0, 2);
  const salary = formatSalary(job);

  return (
    <>
      <section className="border-b border-[#e8e2da] bg-[#f4efea]">
        <div className="container-shell py-10 lg:py-14">
          <Link href="/jobs" className="inline-flex items-center gap-2 text-sm text-[#5f6d6a] hover:text-[#23413d]">
            <ArrowLeft className="h-4 w-4" /> All open roles
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Badge>{job.category || job.department || "Open role"}</Badge>
            {job.employmentType ? <Badge className="bg-white text-[#556564]">{job.employmentType}</Badge> : null}
            {job.vacancies && job.vacancies > 1 ? <Badge className="bg-white text-[#556564]">{job.vacancies} vacancies</Badge> : null}
          </div>
          <h1 className="mt-5 max-w-[820px] font-display text-[clamp(2.4rem,5.2vw,4.1rem)] leading-[1.05] tracking-[-0.03em] text-[#223332]">
            {job.title}
          </h1>
          {job.summary ? <p className="mt-5 max-w-[720px] text-[18px] leading-8 text-[#5f6d6a]">{job.summary}</p> : null}
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#5f6d6a]">
            {job.location ? <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-[#6b8480]" />{job.location}</span> : null}
            {job.experienceLevel ? <span className="inline-flex items-center gap-2"><Briefcase className="h-4 w-4 text-[#6b8480]" />{job.experienceLevel}</span> : null}
            {job.deadline ? <span className="inline-flex items-center gap-2"><CalendarClock className="h-4 w-4 text-[#6b8480]" />Apply by {new Date(job.deadline).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}</span> : null}
            {salary ? <span className="font-medium text-[#3f615c]">{salary}</span> : null}
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#fbf8f4]">
        <div className="container-shell grid gap-10 lg:grid-cols-[1.5fr_0.8fr]">
          <div className="space-y-10">
            {job.description ? (
              <article>
                <h2 className="font-display text-[1.9rem] text-[#223332]">About the role</h2>
                <p className="mt-4 whitespace-pre-line text-[16px] leading-8 text-[#556564]">{job.description}</p>
              </article>
            ) : null}
            {job.responsibilities ? (
              <article>
                <h2 className="font-display text-[1.9rem] text-[#223332]">What you will do</h2>
                <p className="mt-4 whitespace-pre-line text-[16px] leading-8 text-[#556564]">{job.responsibilities}</p>
              </article>
            ) : null}
            {job.requirements ? (
              <article>
                <h2 className="font-display text-[1.9rem] text-[#223332]">What we are looking for</h2>
                <p className="mt-4 whitespace-pre-line text-[16px] leading-8 text-[#556564]">{job.requirements}</p>
              </article>
            ) : null}

            <article className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <div className="flex items-start gap-4">
                <ShieldCheck className="mt-0.5 h-6 w-6 flex-none text-[#4f7a73]" />
                <div>
                  <h3 className="text-lg font-semibold text-[#243332]">A fair, private process</h3>
                  <p className="mt-2 text-[15px] leading-7 text-[#667472]">
                    Your application is stored privately for Beryl Technology Ltd. to review. We only share
                    candidate details with a client after the appropriate consent and shortlisting stage.
                    Beryl does not charge candidates for applying.
                  </p>
                </div>
              </div>
            </article>

            {related.length ? (
              <article>
                <h2 className="font-display text-[1.7rem] text-[#223332]">Similar roles</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {related.map((r) => (
                    <Link key={r.slug} href={jobHref(r)} className="rounded-xl border border-[#e6e0d8] bg-white p-4 transition hover:border-[#c8d5d1]">
                      <p className="font-medium text-[#2f3a38]">{r.title}</p>
                      <p className="mt-1 text-xs text-[#7a8683]">{r.location || "Nigeria"} · {r.employmentType || "Open"}</p>
                    </Link>
                  ))}
                </div>
              </article>
            ) : null}
          </div>

          <aside className="h-fit space-y-5 lg:sticky lg:top-24">
            <div className="surface p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#70817d]">Ready to apply?</p>
              <p className="mt-2 text-[15px] leading-7 text-[#667472]">
                Complete a short application and upload your CV. You will receive a reference number to track your application.
              </p>
              <Button asChild size="lg" className="mt-5 w-full">
                <Link href={`${jobHref(job)}/apply`}>Apply for this role <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <p className="mt-3 text-center text-xs text-[#8a9693]">Takes about 5 minutes</p>
            </div>
            <div className="overflow-hidden rounded-2xl border border-[#e6e0d8] bg-[#ece7df]">
              <div className="relative aspect-[4/3]">
                <Image src="/images/corporate-team.jpg" alt="A candidate meeting a Beryl recruiter" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 33vw" />
              </div>
              <div className="bg-white p-5">
                <p className="text-sm font-semibold text-[#243332]">Questions before applying?</p>
                <p className="mt-2 text-sm leading-6 text-[#667472]">Call Beryl on 0903 390 5066 or email beryldomestics@gmail.com.</p>
                <Link href="/contact" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-[#2f5d57] hover:text-[#23413d]">
                  Contact us <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
