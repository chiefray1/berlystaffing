import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { JobApplicationForm } from "@/components/website/job-application-form";
import { getPublicJob } from "@/lib/services/public-jobs";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const job = await getPublicJob(id);
  return { title: job ? `Apply: ${job.title}` : "Apply" };
}

export default async function ApplyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await getPublicJob(id);
  if (!job) notFound();

  return (
    <>
      <section className="border-b border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell py-12 lg:py-16">
          <Link href={`/jobs/${id}`} className="inline-flex items-center gap-2 text-sm text-[#556175] hover:text-[#0c2a6c]">
            <ArrowLeft className="h-4 w-4" /> Back to role details
          </Link>
          <p className="section-kicker mt-6">Job application</p>
          <h1 className="mt-3 max-w-[820px] font-display text-[clamp(2.3rem,5vw,3.8rem)] leading-[1.06] tracking-[-0.03em] text-[#0a1628]">
            Apply for {job.title}
          </h1>
          <p className="mt-4 max-w-[660px] text-[17px] leading-8 text-[#556175]">
            Tell us about yourself and your experience. Fields marked with an asterisk are required.
          </p>
        </div>
      </section>

      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell grid gap-8 lg:grid-cols-[1.4fr_0.7fr]">
          <JobApplicationForm job={{ id: job.id, title: job.title }} />
          <aside className="h-fit space-y-5 lg:sticky lg:top-24">
            <div className="surface p-6">
              <h2 className="text-lg font-semibold text-[#0a1628]">What happens next</h2>
              <ol className="mt-4 space-y-4">
                {[
                  "We confirm your application and give you a reference number.",
                  "A recruiter reviews your experience against the role.",
                  "Shortlisted candidates are invited to an interview.",
                  "We keep you updated at every stage.",
                ].map((step, i) => (
                  <li key={step} className="flex gap-3 text-sm leading-6 text-[#556175]">
                    <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-[#e7effb] text-xs font-semibold text-[#0c2a6c]">{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="surface p-6">
              <h2 className="text-lg font-semibold text-[#0a1628]">Tips for a strong application</h2>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-[#556175]">
                {[
                  "Be specific about your relevant experience.",
                  "Include references or certifications where you can.",
                  "Upload an up-to-date CV in PDF or Word format.",
                  "Use an email address you check regularly.",
                ].map((tip) => (
                  <li key={tip} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-[#0c2a6c]" />{tip}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
