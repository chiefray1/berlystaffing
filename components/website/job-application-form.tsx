"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileText, Loader2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type FormState = "idle" | "submitting" | "success" | "error";

const selectClass =
  "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-4 py-2 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

function Field({ label, required, children, hint }: { label: string; required?: boolean; children: React.ReactNode; hint?: string }) {
  return (
    <div className="space-y-2">
      <Label>{label} {required && <span className="text-[#b06a5a]">*</span>}</Label>
      {children}
      {hint ? <p className="text-xs leading-5 text-[#8a9693]">{hint}</p> : null}
    </div>
  );
}

export function JobApplicationForm({ job }: { job: { id: string; title: string } }) {
  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    fullName: "", email: "", phone: "", address: "", city: "", state: "", position: job.title,
    experience: "", skills: "", qualifications: "", expectedSalary: "", availability: "",
  });

  function set(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.fullName || !form.email || !form.phone || !form.position) {
      setError("Please complete your name, email, phone number, and the role you are applying for.");
      return;
    }

    setState("submitting");
    try {
      let cvUrl = "";
      const file = fileRef.current?.files?.[0];
      if (file) {
        setUploading(true);
        const uploadBody = new FormData();
        uploadBody.set("file", file);
        const uploadRes = await fetch("/api/public/upload", { method: "POST", body: uploadBody });
        const uploaded = await uploadRes.json().catch(() => ({}));
        if (!uploadRes.ok) throw new Error(uploaded.error || "Could not upload your CV.");
        cvUrl = uploaded.url || "";
      }

      const res = await fetch("/api/public/job-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, cvUrl, jobPositionId: job.id || "" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Unable to submit your application.");
      setReference(data.reference || "");
      setState("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setState("error");
    } finally {
      setUploading(false);
    }
  }

  if (state === "success") {
    return (
      <div className="surface flex min-h-[420px] flex-col items-center justify-center p-8 text-center md:p-12">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e7f1ee] text-[#3f7a6a]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-6 font-display text-[2.2rem] leading-tight text-[#223332]">Application received.</h2>
        <p className="mt-3 max-w-[460px] text-[16px] leading-8 text-[#667472]">
          Thank you for applying for <strong>{job.title}</strong>. We have received your application and will review it with care.
        </p>
        {reference ? (
          <p className="mt-5 rounded-full bg-[#f4f1ec] px-5 py-2.5 text-sm text-[#556564]">
            Reference: <span className="font-semibold text-[#31403e]">{reference}</span>
          </p>
        ) : null}
        <p className="mt-5 max-w-[460px] text-sm leading-7 text-[#7a8683]">
          Keep your reference safe. You can check progress in the candidate portal at any time.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild><Link href="/candidate-portal">Check application status</Link></Button>
          <Button asChild variant="outline"><Link href="/jobs">Browse other roles</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="surface p-6 md:p-8">
      <div className="rounded-2xl bg-[#f7f4ef] p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#70817d]">Applying for</p>
        <p className="mt-1 font-display text-2xl text-[#223332]">{job.title}</p>
      </div>

      <div className="mt-6 space-y-5">
        <Field label="Full name" required>
          <Input value={form.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="Your full name" required autoComplete="name" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email address" required>
            <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" required autoComplete="email" />
          </Field>
          <Field label="Phone number" required>
            <Input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="0903 390 5066" required autoComplete="tel" />
          </Field>
        </div>

        <Field label="Residential address">
          <Input value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Street address" autoComplete="street-address" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="City">
            <Input value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="City" autoComplete="address-level2" />
          </Field>
          <Field label="State">
            <Input value={form.state} onChange={(e) => set("state", e.target.value)} placeholder="State" autoComplete="address-level1" />
          </Field>
        </div>

        <Field label="Role you are applying for" required>
          <Input value={form.position} onChange={(e) => set("position", e.target.value)} required />
        </Field>

        <Field label="Professional experience" hint="Outline your relevant roles, responsibilities, and years of experience.">
          <Textarea value={form.experience} onChange={(e) => set("experience", e.target.value)} placeholder="Tell us about your relevant experience." className="min-h-[140px]" />
        </Field>

        <Field label="Skills" hint="Separate skills with commas, e.g. customer care, scheduling, braiding.">
          <Input value={form.skills} onChange={(e) => set("skills", e.target.value)} placeholder="Your key skills" />
        </Field>

        <Field label="Qualifications and certifications">
          <Textarea value={form.qualifications} onChange={(e) => set("qualifications", e.target.value)} placeholder="Schools, certifications, training, references." />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Expected salary (optional)">
            <Input value={form.expectedSalary} onChange={(e) => set("expectedSalary", e.target.value)} placeholder="e.g. NGN 250,000 / month" />
          </Field>
          <Field label="Availability">
            <select className={selectClass} value={form.availability} onChange={(e) => set("availability", e.target.value)}>
              <option value="">Choose availability</option>
              <option>Immediately</option>
              <option>Within 2 weeks</option>
              <option>Within 1 month</option>
              <option>More than 1 month</option>
              <option>Flexible</option>
            </select>
          </Field>
        </div>

        <Field label="Upload your CV" hint="PDF, Word, JPEG, or PNG up to 5MB. Optional but strongly recommended.">
          <div className="rounded-xl border border-dashed border-[#cfc7bd] bg-[#fbf9f6] p-4">
            <div className="flex items-center gap-3">
              <UploadCloud className="h-5 w-5 flex-none text-[#4f7a73]" />
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                className="block w-full text-sm text-[#2f3a38] file:mr-3 file:rounded-lg file:border-0 file:bg-[#edf4f2] file:px-3 file:py-1.5 file:text-sm file:text-[#2f5d57]"
              />
            </div>
            {uploading ? <p className="mt-2 inline-flex items-center gap-2 text-xs text-[#5f6d6a]"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading CV...</p> : null}
          </div>
        </Field>

        <div className="rounded-xl bg-[#f7f4ef] p-4 text-xs leading-6 text-[#7a8683]">
          <p className="inline-flex items-center gap-2 font-medium text-[#556564]"><FileText className="h-4 w-4" /> Privacy notice</p>
          <p className="mt-1">
            Your details and documents are stored privately for Beryl Technology Ltd. to assess your application.
            We process applicant data under the Nigeria Data Protection Act 2023 and only share shortlisted profiles
            with clients with your permission.
          </p>
        </div>

        {error ? <p className="text-sm text-[#b34b4b]" role="alert">{error}</p> : null}

        <Button type="submit" size="lg" disabled={state === "submitting"} className="w-full sm:w-auto">
          {state === "submitting" ? <><Loader2 className="h-4 w-4 animate-spin" /> Submitting application...</> : "Submit application"}
        </Button>
      </div>
    </form>
  );
}
