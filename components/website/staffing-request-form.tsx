"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type FormState = "idle" | "submitting" | "success" | "error";

const selectClass =
  "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-4 py-2 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

const areas = ["Household support", "Beauty and wellness", "Corporate and professional", "Hotel and hospitality", "Other staffing need"];
const arrangements = ["Full-time", "Part-time", "Contract", "Temporary", "Live-in", "Live-out", "Flexible"];

function Field({ label, required, children, hint }: { label: string; required?: boolean; children: React.ReactNode; hint?: string }) {
  return (
    <div className="space-y-2">
      <Label>{label} {required && <span className="text-[#b06a5a]">*</span>}</Label>
      {children}
      {hint ? <p className="text-xs leading-5 text-[#8a9693]">{hint}</p> : null}
    </div>
  );
}

export function StaffingRequestForm({ positions }: { positions: string[] }) {
  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [form, setForm] = useState({
    fullName: "", companyName: "", email: "", phone: "", location: "",
    staffingArea: "", position: "", quantity: "1", timeframe: "",
    startDate: "", budgetRange: "", preferredExperience: "", qualifications: "",
    responsibilities: "", specialRequirements: "", details: "",
  });

  function set(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.fullName || !form.email || !form.phone || !form.location || !form.staffingArea || !form.position || !form.timeframe) {
      setError("Please complete the required fields: your name, contact details, location, staffing area, position, and arrangement.");
      return;
    }
    setState("submitting");
    try {
      const res = await fetch("/api/public/staffing-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          quantity: Number(form.quantity) || 1,
          details: [form.preferredExperience, form.qualifications, form.details].filter(Boolean).join("\n\n"),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Unable to submit your request.");
      setReference(data.reference || "");
      setState("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setState("error");
    }
  }

  if (state === "success") {
    return (
      <div className="surface flex min-h-[460px] flex-col items-center justify-center p-8 text-center md:p-12">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e7f1ee] text-[#3f7a6a]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-6 font-display text-[2.2rem] leading-tight text-[#223332]">Request received.</h2>
        <p className="mt-3 max-w-[480px] text-[16px] leading-8 text-[#667472]">
          Thank you. Your staffing request is with the Beryl team. A coordinator will review the requirements and contact you using the details you provided.
        </p>
        {reference ? (
          <p className="mt-5 rounded-full bg-[#f4f1ec] px-5 py-2.5 text-sm text-[#556564]">
            Request reference: <span className="font-semibold text-[#31403e]">{reference}</span>
          </p>
        ) : null}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild><Link href="/client-portal">Track your request</Link></Button>
          <Button asChild variant="outline"><Link href="/services">Explore staffing services</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="surface p-6 md:p-8">
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#70817d]">Your details</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <Field label="Client name" required>
              <Input value={form.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="Your full name" required autoComplete="name" />
            </Field>
            <Field label="Organisation name" hint="Leave blank for a private household.">
              <Input value={form.companyName} onChange={(e) => set("companyName", e.target.value)} placeholder="Company or organisation" autoComplete="organization" />
            </Field>
            <Field label="Email address" required>
              <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" required autoComplete="email" />
            </Field>
            <Field label="Phone number" required>
              <Input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="0903 390 5066" required autoComplete="tel" />
            </Field>
          </div>
          <div className="mt-5">
            <Field label="Location where staff are needed" required>
              <Input value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="City, area, or full address" required />
            </Field>
          </div>
        </div>

        <div className="border-t border-[#eee8e0] pt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#70817d]">The staffing need</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <Field label="Staffing category" required>
              <select className={selectClass} value={form.staffingArea} onChange={(e) => set("staffingArea", e.target.value)} required>
                <option value="">Choose a category</option>
                {areas.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </Field>
            <Field label="Position required" required>
              <select className={selectClass} value={form.position} onChange={(e) => set("position", e.target.value)} required>
                <option value="">Choose a position</option>
                {positions.map((p) => <option key={p} value={p}>{p}</option>)}
                <option value="Other / not listed">Other / not listed</option>
              </select>
            </Field>
            <Field label="Number of employees required">
              <Input type="number" min={1} max={500} value={form.quantity} onChange={(e) => set("quantity", e.target.value)} />
            </Field>
            <Field label="Employment arrangement" required>
              <select className={selectClass} value={form.timeframe} onChange={(e) => set("timeframe", e.target.value)} required>
                <option value="">Choose an arrangement</option>
                {arrangements.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </Field>
            <Field label="Preferred experience">
              <Input value={form.preferredExperience} onChange={(e) => set("preferredExperience", e.target.value)} placeholder="e.g. 3+ years in a similar role" />
            </Field>
            <Field label="Expected commencement date">
              <Input type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
            </Field>
            <Field label="Salary or budget range" hint="A guide helps us match the right level of experience.">
              <Input value={form.budgetRange} onChange={(e) => set("budgetRange", e.target.value)} placeholder="e.g. NGN 180,000 – 250,000 / month" />
            </Field>
            <Field label="Required qualifications">
              <Input value={form.qualifications} onChange={(e) => set("qualifications", e.target.value)} placeholder="Certifications, checks, or must-have skills" />
            </Field>
          </div>
          <div className="mt-5 space-y-5">
            <Field label="Job responsibilities">
              <Textarea value={form.responsibilities} onChange={(e) => set("responsibilities", e.target.value)} placeholder="Describe the day-to-day responsibilities and reporting line." />
            </Field>
            <Field label="Special requirements">
              <Textarea value={form.specialRequirements} onChange={(e) => set("specialRequirements", e.target.value)} placeholder="Working hours, live-in arrangements, language, driving, or other requirements." />
            </Field>
          </div>
        </div>

        <div className="rounded-xl bg-[#f7f4ef] p-4 text-xs leading-6 text-[#7a8683]">
          Your request is stored privately for Beryl Technology Ltd. We will acknowledge it by email and contact you to confirm requirements.
          Candidate profiles are only shared with you after shortlisting and consent.
        </div>

        {error ? <p className="text-sm text-[#b34b4b]" role="alert">{error}</p> : null}

        <Button type="submit" size="lg" disabled={state === "submitting"} className="w-full sm:w-auto">
          {state === "submitting" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending request...</> : "Send staffing request"}
        </Button>
      </div>
    </form>
  );
}
