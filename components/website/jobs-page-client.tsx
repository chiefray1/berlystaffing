"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Loader2 } from "lucide-react";
import type { PublicJob } from "@/lib/services/public-jobs";

const fallbackJobOptions = [
  "Spa Coordinator",
  "Salon Coordinator",
  "Lash and Brow Technician",
  "Seasoned Braider",
  "Digital Marketing Manager",
  "Personal Assistant / House Supervisor",
  "Female Videographer",
];

const staffingAreas = ["Household support", "Beauty and wellness", "Corporate and creative", "Other staffing need"];
const timeframes = ["As soon as possible", "Within one month", "Planning ahead"];

type FormState = "idle" | "submitting" | "success" | "error";

export function JobsPageClient({ openJobs = [] }: { openJobs?: PublicJob[] }) {
  const searchParams = useSearchParams();
  const preselectedRole = searchParams.get("role") || "";

  const jobOptions = openJobs.length ? openJobs.map((j) => j.title) : fallbackJobOptions;

  const [clientState, setClientState] = useState<FormState>("idle");
  const [jobState, setJobState] = useState<FormState>("idle");
  const [clientError, setClientError] = useState("");
  const [jobError, setJobError] = useState("");
  const [clientRef, setClientRef] = useState("");
  const [jobRef, setJobRef] = useState("");

  const [client, setClient] = useState({
    fullName: "", email: "", phone: "", location: "", staffingArea: "", position: "", timeframe: "", details: "",
  });
  const [job, setJob] = useState({
    fullName: "", email: "", phone: "", position: preselectedRole, jobPositionId: "", experience: "",
  });

  async function submitClient(e: React.FormEvent) {
    e.preventDefault();
    setClientError("");
    if (!client.fullName || !client.email || !client.phone || !client.location || !client.staffingArea || !client.position || !client.timeframe) {
      setClientError("Please complete all required fields.");
      return;
    }
    setClientState("submitting");
    try {
      const res = await fetch("/api/public/staffing-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(client),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Unable to submit your request.");
      setClientRef(data.reference || "");
      setClientState("success");
      setClient({ fullName: "", email: "", phone: "", location: "", staffingArea: "", position: "", timeframe: "", details: "" });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setClientError(message);
      setClientState("error");
    }
  }

  async function submitJob(e: React.FormEvent) {
    e.preventDefault();
    setJobError("");
    if (!job.fullName || !job.email || !job.phone || !job.position) {
      setJobError("Please complete all required fields.");
      return;
    }
    setJobState("submitting");
    try {
      const res = await fetch("/api/public/job-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(job),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Unable to submit your application.");
      setJobRef(data.reference || "");
      setJobState("success");
      setJob({ fullName: "", email: "", phone: "", position: "", jobPositionId: "", experience: "" });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setJobError(message);
      setJobState("error");
    }
  }

  return (
    <>
      <section className="border-b border-[#e8e2da] bg-[#f4efea]">
        <div className="container-shell py-16 lg:py-20">
          <p className="section-kicker">Jobs at Beryl</p>
          <h1 className="font-display text-[clamp(2.4rem,5.5vw,4.2rem)] leading-[1.06] tracking-[-0.03em] text-[#223332]">How can we help?</h1>
          <p className="mt-6 max-w-[640px] text-[18px] leading-8 text-[#5f6d6a]">
            Tell us if you need to recruit staff or you&rsquo;re looking for your next role.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <a href="#client-request" className="group surface overflow-hidden">
              <div className="relative aspect-[16/9]">
                <Image src="https://beryl-home-and-careers.lovable.app/assets/beryl-home-staffing-AMB84wjQ.jpg" alt="A household supervisor meeting with a client" fill className="object-cover transition-transform duration-500 group-hover:scale-[1.02]" sizes="(max-width: 768px) 100vw, 50vw" />
              </div>
              <div className="p-6">
                <p className="text-[12px] font-semibold tracking-[0.14em] text-[#70817d] uppercase">For clients</p>
                <h2 className="mt-2 font-display text-[1.8rem] text-[#223332]">Need to recruit staff?</h2>
                <p className="mt-2 text-[15px] leading-7 text-[#667472]">Share the role, location, and timing for your home or organisation.</p>
                <span className="mt-4 inline-flex rounded-full bg-[#eef4f2] px-4 py-2 text-sm font-medium text-[#3f615c]">For clients</span>
              </div>
            </a>
            <a href="#job-application" className="group surface overflow-hidden">
              <div className="relative aspect-[16/9]">
                <Image src="https://beryl-home-and-careers.lovable.app/assets/beryl-beauty-staffing-Bf2g0Vw7.jpg" alt="A beauty professional at work in a salon" fill className="object-cover transition-transform duration-500 group-hover:scale-[1.02]" sizes="(max-width: 768px) 100vw, 50vw" />
              </div>
              <div className="p-6">
                <p className="text-[12px] font-semibold tracking-[0.14em] text-[#70817d] uppercase">For job seekers</p>
                <h2 className="mt-2 font-display text-[1.8rem] text-[#223332]">Looking for a job?</h2>
                <p className="mt-2 text-[15px] leading-7 text-[#667472]">Choose an open position and tell us about your relevant experience.</p>
                <span className="mt-4 inline-flex rounded-full bg-[#eef4f2] px-4 py-2 text-sm font-medium text-[#3f615c]">For job seekers</span>
              </div>
            </a>
          </div>
        </div>
      </section>

      <section id="client-request" className="section-pad scroll-mt-24 bg-[#fbf8f4]">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="section-kicker">Client staffing request</p>
            <h2 className="section-title">Tell us who you need.</h2>
            <p className="section-lead mt-5">Share the role, location, and timing for your home or organisation. We&rsquo;ll review your request and get back to you.</p>
            <div className="mt-8 space-y-4 text-[15px] leading-7 text-[#667472]">
              <p className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-[#4f7a73]" />Household, beauty &amp; wellness, and corporate staffing.</p>
              <p className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-[#4f7a73]" />A thoughtful, people-first matching process.</p>
              <p className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-[#4f7a73]" />We&rsquo;ll follow up using the contact details you provide.</p>
            </div>
          </div>
          <div className="surface p-6 md:p-8">
            {clientState === "success" ? (
              <SuccessMessage title="Request received." message="Thank you for reaching out. We’ve received your staffing request and will contact you shortly." reference={clientRef} onReset={() => setClientState("idle")} resetLabel="Send another request" />
            ) : (
              <form onSubmit={submitClient} className="space-y-5">
                <Field label="Full name" required><Input name="fullName" value={client.fullName} onChange={(e) => setClient({ ...client, fullName: e.target.value })} placeholder="Your full name" required /></Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Email address" required><Input type="email" name="email" value={client.email} onChange={(e) => setClient({ ...client, email: e.target.value })} placeholder="you@example.com" required /></Field>
                  <Field label="Phone number" required><Input type="tel" name="phone" value={client.phone} onChange={(e) => setClient({ ...client, phone: e.target.value })} placeholder="0903 390 5066" required /></Field>
                </div>
                <Field label="Location where staff are needed" required><Input name="location" value={client.location} onChange={(e) => setClient({ ...client, location: e.target.value })} placeholder="City / area" required /></Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Staffing area" required>
                    <select name="staffingArea" value={client.staffingArea} onChange={(e) => setClient({ ...client, staffingArea: e.target.value })} required className={selectClass}>
                      <option value="">Choose an area</option>
                      {staffingAreas.map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </Field>
                  <Field label="Position you need" required>
                    <select name="position" value={client.position} onChange={(e) => setClient({ ...client, position: e.target.value })} required className={selectClass}>
                      <option value="">Choose a position</option>
                      {jobOptions.map((p) => <option key={p} value={p}>{p}</option>)}
                      <option value="Other / not listed">Other / not listed</option>
                    </select>
                  </Field>
                </div>
                <Field label="When do you need staff?" required>
                  <select name="timeframe" value={client.timeframe} onChange={(e) => setClient({ ...client, timeframe: e.target.value })} required className={selectClass}>
                    <option value="">Choose a timeframe</option>
                    {timeframes.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </Field>
                <Field label="Tell us about the staffing need"><Textarea name="details" value={client.details} onChange={(e) => setClient({ ...client, details: e.target.value })} placeholder="Share any helpful details about the role, schedule, or requirements." /></Field>
                {clientError && <p className="text-sm text-[#b34b4b]" role="alert">{clientError}</p>}
                <p className="text-xs leading-6 text-[#7a8683]">Your details are stored privately for Beryl Technology Ltd. to review.</p>
                <Button type="submit" size="lg" disabled={clientState === "submitting"} className="w-full sm:w-auto">
                  {clientState === "submitting" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</> : "Send staffing request"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>

      <section id="job-application" className="section-pad scroll-mt-24 border-t border-[#e8e2da] bg-white">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="section-kicker">Job application</p>
            <h2 className="section-title">Apply to join Beryl.</h2>
            <p className="section-lead mt-5">Choose an open position and tell us about your relevant experience. We&rsquo;ll be in touch if there&rsquo;s a good fit.</p>
            <div className="mt-8 rounded-2xl bg-[#f7f4ef] p-6">
              <p className="text-sm font-semibold text-[#31403e]">Open positions</p>
              <ul className="mt-3 space-y-2 text-[14px] text-[#5f6d6a]">
                {(openJobs.length ? openJobs : jobOptions.map((title) => ({ id: "", title, location: null, employmentType: null }))).map((j) => (
                  <li key={`${j.id}-${j.title}`} className="flex gap-2">
                    <span className="mt-[9px] h-1.5 w-1.5 flex-none rounded-full bg-[#7aa39b]" />
                    <span>
                      {j.title}
                      {j.location ? <span className="text-[#8a9693]"> · {j.location}</span> : null}
                      {j.employmentType ? <span className="text-[#8a9693]"> · {String(j.employmentType).replace(/_/g, " ")}</span> : null}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="surface p-6 md:p-8">
            {jobState === "success" ? (
              <SuccessMessage title="Application received." message="Thank you for applying. We’ve received your application and will review it with care." reference={jobRef} onReset={() => setJobState("idle")} resetLabel="Submit another application" />
            ) : (
              <form onSubmit={submitJob} className="space-y-5">
                <Field label="Full name" required><Input name="fullName" value={job.fullName} onChange={(e) => setJob({ ...job, fullName: e.target.value })} placeholder="Your full name" required /></Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Email address" required><Input type="email" name="email" value={job.email} onChange={(e) => setJob({ ...job, email: e.target.value })} placeholder="you@example.com" required /></Field>
                  <Field label="Phone number" required><Input type="tel" name="phone" value={job.phone} onChange={(e) => setJob({ ...job, phone: e.target.value })} placeholder="0903 390 5066" required /></Field>
                </div>
                <Field label="Position you are applying for" required>
                  <select name="position" value={job.position} onChange={(e) => {
                    const title = e.target.value;
                    const match = openJobs.find((j) => j.title === title);
                    setJob({ ...job, position: title, jobPositionId: match?.id ?? "" });
                  }} required className={selectClass}>
                    <option value="">Choose an open position</option>
                    {jobOptions.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </Field>
                <Field label="Relevant experience"><Textarea name="experience" value={job.experience} onChange={(e) => setJob({ ...job, experience: e.target.value })} placeholder="Tell us a bit about your experience and why this role is a good fit." className="min-h-[160px]" /></Field>
                {jobError && <p className="text-sm text-[#b34b4b]" role="alert">{jobError}</p>}
                <p className="text-xs leading-6 text-[#7a8683]">Your details are stored privately for Beryl Technology Ltd. to review.</p>
                <Button type="submit" size="lg" disabled={jobState === "submitting"} className="w-full sm:w-auto">
                  {jobState === "submitting" ? <><Loader2 className="h-4 w-4 animate-spin" /> Submitting...</> : "Submit application"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

const selectClass = "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-4 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-[#9fc0b8]";

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label} {required && <span className="text-[#b06a5a]">*</span>}</Label>
      {children}
    </div>
  );
}

function SuccessMessage({ title, message, reference, onReset, resetLabel }: { title: string; message: string; reference?: string; onReset: () => void; resetLabel: string }) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center py-10 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e7f1ee] text-[#3f7a6a]">
        <CheckCircle2 className="h-7 w-7" />
      </div>
      <h3 className="mt-5 font-display text-[2rem] text-[#223332]">{title}</h3>
      <p className="mt-3 max-w-[420px] text-[15px] leading-7 text-[#667472]">{message}</p>
      {reference && (
        <p className="mt-4 rounded-full bg-[#f4f1ec] px-4 py-2 text-sm text-[#556564]">
          Reference: <span className="font-semibold text-[#31403e]">{reference}</span>
        </p>
      )}
      <Button variant="outline" className="mt-7" onClick={onReset}>{resetLabel}</Button>
    </div>
  );
}
