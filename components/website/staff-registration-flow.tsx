"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UploadField, type UploadedFile } from "@/components/website/upload-field";
import {
  AVAILABILITY_OPTIONS,
  STAFF_ROLE_OPTIONS,
  TITLE_OPTIONS,
  WORK_ARRANGEMENT_OPTIONS,
  isProfessionalRole,
} from "@/lib/content/staff-registration";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const selectClass =
  "flex h-11 w-full rounded-md border border-[#d8dfe7] bg-[#fdfeff] px-4 py-2 text-sm text-[#0a1628] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5273b5] focus-visible:border-[#5273b5]";

type FormFields = {
  title: string;
  fullName: string;
  phone: string;
  alternatePhone: string;
  email: string;
  houseAddress: string;
  bvn: string;
  nin: string;
  city: string;
  stateOfResidence: string;
  address: string;
  stateOfOrigin: string;
  otherStaffCategory: string;
  preferredLocation: string;
  expectedSalary: string;
  yearsExperience: string;
  skills: string;
  experienceSummary: string;
  qualifications: string;
  refereeName: string;
  refereePhone: string;
  refereeRelationship: string;
};

const emptyForm: FormFields = {
  title: "",
  fullName: "",
  phone: "",
  alternatePhone: "",
  email: "",
  houseAddress: "",
  bvn: "",
  nin: "",
  city: "",
  stateOfResidence: "",
  address: "",
  stateOfOrigin: "",
  otherStaffCategory: "",
  preferredLocation: "",
  expectedSalary: "",
  yearsExperience: "",
  skills: "",
  experienceSummary: "",
  qualifications: "",
  refereeName: "",
  refereePhone: "",
  refereeRelationship: "",
};

function formatLongDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function Field({
  label,
  htmlFor,
  required,
  hint,
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={htmlFor}>
        {label} {required ? <span className="text-[#f22c2d]">*</span> : null}
      </Label>
      {children}
      {hint ? <p className="text-xs leading-5 text-[#556175]">{hint}</p> : null}
    </div>
  );
}

function optionCardClass(selected: boolean) {
  return cn(
    "flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-sm transition-colors",
    selected
      ? "border-[#0c2a6c] bg-[#e7effb] font-medium text-[#0a1628]"
      : "border-[#d8dfe7] bg-[#fdfeff] text-[#556175] hover:border-[#5273b5]",
  );
}

export function StaffRegistrationFlow({ today }: { today: string }) {
  const [roles, setRoles] = useState<string[]>([]);
  const [workArrangement, setWorkArrangement] = useState("");
  const [availability, setAvailability] = useState("");
  const [form, setForm] = useState<FormFields>(emptyForm);
  const [photo, setPhoto] = useState<UploadedFile | null>(null);
  const [resume, setResume] = useState<UploadedFile | null>(null);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const flowRef = useRef<HTMLDivElement>(null);

  const declarationName = [form.title, form.fullName.trim()].filter(Boolean).join(" ");
  const professionalRoleSelected = roles.some(isProfessionalRole);

  function setField(key: keyof FormFields, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleRole(role: string) {
    setRoles((prev) =>
      prev.includes(role) ? prev.filter((item) => item !== role) : [...prev, role],
    );
    setError("");
  }

  function scrollToTop() {
    const el = flowRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const bvnDigits = form.bvn.replace(/\D/g, "");
    const ninDigits = form.nin.replace(/\D/g, "");
    const missing: string[] = [];
    if (!form.title) missing.push("title");
    if (!form.fullName.trim()) missing.push("full name");
    if (!form.phone.trim()) missing.push("phone number");
    if (!form.email.trim()) missing.push("email address");
    if (form.houseAddress.trim().length < 5) missing.push("house address");
    if (!bvnDigits) missing.push("BVN");
    if (!ninDigits) missing.push("NIN");
    if (roles.length === 0 && !form.otherStaffCategory.trim()) {
      missing.push("the role(s) you are interested in");
    }
    if (!workArrangement) missing.push("work arrangement");
    if (!availability) missing.push("availability");
    if (!photo) missing.push("passport photograph");
    if (professionalRoleSelected && !resume) {
      missing.push("resume/CV for the professional role selected");
    }
    if (!declarationAccepted) missing.push("declaration acknowledgement");
    if (missing.length > 0) {
      setError(`Please complete: ${missing.join(", ")}.`);
      return;
    }
    if (bvnDigits.length !== 11) {
      setError("Enter a valid 11-digit BVN.");
      return;
    }
    if (ninDigits.length !== 11) {
      setError("Enter a valid 11-digit NIN.");
      return;
    }

    const expectedSalary =
      form.expectedSalary.trim() === "" ? undefined : Number(form.expectedSalary);
    const yearsExperience =
      form.yearsExperience.trim() === "" ? undefined : Number(form.yearsExperience);

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/staff-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          houseAddress: form.houseAddress.trim(),
          bvn: bvnDigits,
          nin: ninDigits,
          staffCategories: roles,
          workArrangement,
          availability,
          expectedSalary:
            expectedSalary !== undefined && Number.isFinite(expectedSalary)
              ? expectedSalary
              : undefined,
          yearsExperience:
            yearsExperience !== undefined && Number.isFinite(yearsExperience)
              ? Math.round(yearsExperience)
              : undefined,
          photoUrl: photo?.url || "",
          resumeUrl: resume?.url || "",
          declarationAccepted: true,
          website: honeypot,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Unable to submit your registration.");
      setReference(data.reference || "");
      setSubmitted(true);
      requestAnimationFrame(scrollToTop);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div ref={flowRef} className="scroll-mt-24">
      <div className="mx-auto w-full max-w-4xl">
        {submitted ? (
          <div className="surface flex flex-col items-center p-8 text-center sm:p-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e7effb] text-[#0c2a6c]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <p className="section-kicker mt-6">Staff registration</p>
            <h2 className="font-display text-3xl leading-tight text-[#0a1628] sm:text-4xl">
              Staff registration received.
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-8 text-[#556175]">
              Thank you{form.fullName ? `, ${form.title} ${form.fullName}` : ""}. Your Staff
              Registration Form is with Beryl Technology Ltd. A recruiter will review your details
              and contact you using the information you provided when a suitable opportunity comes
              up.
            </p>
            {reference ? (
              <p className="mt-5 rounded-md bg-[#e7effb] px-5 py-2.5 text-sm text-[#556175]">
                Registration reference:{" "}
                <span className="font-semibold text-[#0a1628]">{reference}</span>
              </p>
            ) : null}
            <p className="mt-3 text-xs text-[#556175]">
              Declaration signed · {formatLongDate(today)}
            </p>
            <p className="mt-5 max-w-md text-sm leading-7 text-[#556175]">
              Keep your reference safe. You can check progress in the candidate portal using the
              email address you registered with.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link href="/candidate-portal">Go to candidate portal</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/jobs">Browse open roles</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/services">Back to staffing services</Link>
              </Button>
            </div>
          </div>
        ) : (
          <form
            id="staff-registration-form"
            onSubmit={submit}
            className="surface p-6 sm:p-8 md:p-10"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#d8dfe7] pb-6">
              <div>
                <p className="section-kicker">Staff registration form</p>
                <h2 className="font-display text-3xl leading-tight text-[#0a1628] sm:text-4xl">
                  Tell us about yourself and the work you want.
                </h2>
                <p className="mt-2 text-sm text-[#556175]">Date: {formatLongDate(today)}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#b8c9e8] bg-[#e7effb] px-3 py-1.5 text-xs font-semibold text-[#0c2a6c]">
                <ShieldCheck className="h-3.5 w-3.5" /> Sent directly to the Beryl team
              </span>
            </div>

            <div className="mt-7 space-y-8">
              <fieldset className="space-y-5">
                <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-[#556175]">
                  Personal details
                </legend>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Title" htmlFor="staff-title" required>
                    <select
                      id="staff-title"
                      className={selectClass}
                      value={form.title}
                      onChange={(e) => setField("title", e.target.value)}
                      required
                    >
                      <option value="">Choose title</option>
                      {TITLE_OPTIONS.map((title) => (
                        <option key={title} value={title}>
                          {title}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Full name" htmlFor="staff-fullName" required>
                    <Input
                      id="staff-fullName"
                      value={form.fullName}
                      onChange={(e) => setField("fullName", e.target.value)}
                      placeholder="Your full name"
                      autoComplete="name"
                      maxLength={150}
                      required
                    />
                  </Field>
                  <UploadField
                    id="staff-photo"
                    label="Passport photograph"
                    required
                    kind="image"
                    folder="staff-photos"
                    accept=".jpg,.jpeg,.png"
                    preview
                    value={photo}
                    onChange={setPhoto}
                    className="sm:col-span-2"
                    hint="Upload a clear, recent passport-style photograph of yourself (JPEG or PNG, up to 5MB)."
                  />
                  <Field label="Phone number" htmlFor="staff-phone" required>
                    <Input
                      id="staff-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setField("phone", e.target.value)}
                      placeholder="e.g. 0803 000 0000"
                      autoComplete="tel"
                      maxLength={40}
                      required
                    />
                  </Field>
                  <Field label="Alternate phone number" htmlFor="staff-alternatePhone">
                    <Input
                      id="staff-alternatePhone"
                      type="tel"
                      value={form.alternatePhone}
                      onChange={(e) => setField("alternatePhone", e.target.value)}
                      placeholder="Optional second number"
                      maxLength={40}
                    />
                  </Field>
                  <Field label="Email address" htmlFor="staff-email" required className="sm:col-span-2">
                    <Input
                      id="staff-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setField("email", e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      maxLength={200}
                      required
                    />
                  </Field>
                  <Field
                    label="House address"
                    htmlFor="staff-houseAddress"
                    required
                    className="sm:col-span-2"
                    hint="Enter the full house address where you currently live."
                  >
                    <Input
                      id="staff-houseAddress"
                      value={form.houseAddress}
                      onChange={(e) => setField("houseAddress", e.target.value)}
                      placeholder="House number, street, area, town"
                      autoComplete="street-address"
                      minLength={5}
                      maxLength={300}
                      required
                    />
                  </Field>
                  <Field
                    label="Bank Verification Number (BVN)"
                    htmlFor="staff-bvn"
                    required
                    hint="Your 11-digit BVN."
                  >
                    <Input
                      id="staff-bvn"
                      type="text"
                      inputMode="numeric"
                      value={form.bvn}
                      onChange={(e) => setField("bvn", e.target.value.replace(/\D/g, "").slice(0, 11))}
                      placeholder="11-digit BVN"
                      pattern="\d{11}"
                      maxLength={11}
                      autoComplete="off"
                      required
                    />
                  </Field>
                  <Field
                    label="National Identification Number (NIN)"
                    htmlFor="staff-nin"
                    required
                    hint="Your 11-digit NIN."
                  >
                    <Input
                      id="staff-nin"
                      type="text"
                      inputMode="numeric"
                      value={form.nin}
                      onChange={(e) => setField("nin", e.target.value.replace(/\D/g, "").slice(0, 11))}
                      placeholder="11-digit NIN"
                      pattern="\d{11}"
                      maxLength={11}
                      autoComplete="off"
                      required
                    />
                  </Field>
                  <Field label="City / LGA" htmlFor="staff-city">
                    <Input
                      id="staff-city"
                      value={form.city}
                      onChange={(e) => setField("city", e.target.value)}
                      placeholder="City or Local Government Area"
                      maxLength={100}
                    />
                  </Field>
                  <Field label="State of residence" htmlFor="staff-stateOfResidence">
                    <Input
                      id="staff-stateOfResidence"
                      value={form.stateOfResidence}
                      onChange={(e) => setField("stateOfResidence", e.target.value)}
                      placeholder="State where you live"
                      maxLength={100}
                    />
                  </Field>
                  <Field label="State of origin" htmlFor="staff-stateOfOrigin">
                    <Input
                      id="staff-stateOfOrigin"
                      value={form.stateOfOrigin}
                      onChange={(e) => setField("stateOfOrigin", e.target.value)}
                      placeholder="State of origin"
                      maxLength={100}
                    />
                  </Field>
                </div>
              </fieldset>

              <fieldset className="space-y-5 border-t border-[#d8dfe7] pt-7">
                <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-[#556175]">
                  Work preferences
                </legend>
                <div>
                  <p className="text-sm font-medium text-[#0a1628]">
                    What kind of work are you looking for?{" "}
                    <span className="text-[#f22c2d]">*</span>
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#556175]">
                    Select all the roles you are open to.
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {STAFF_ROLE_OPTIONS.map((role) => (
                      <label key={role} className={optionCardClass(roles.includes(role))}>
                        <input
                          type="checkbox"
                          name="staffRoles"
                          value={role}
                          checked={roles.includes(role)}
                          onChange={() => toggleRole(role)}
                          className="h-4 w-4 flex-none accent-[#0c2a6c]"
                        />
                        <span>{role}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <Field
                  label="Other role (please specify)"
                  htmlFor="staff-otherStaffCategory"
                  hint="Not listed above? Describe the role you are looking for."
                >
                  <Input
                    id="staff-otherStaffCategory"
                    value={form.otherStaffCategory}
                    onChange={(e) => setField("otherStaffCategory", e.target.value)}
                    placeholder="e.g. Laundry assistant, tutor, personal aide"
                    maxLength={200}
                  />
                </Field>

                <div>
                  <p className="text-sm font-medium text-[#0a1628]">
                    Work arrangement <span className="text-[#f22c2d]">*</span>
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {WORK_ARRANGEMENT_OPTIONS.map((option) => (
                      <label key={option} className={optionCardClass(workArrangement === option)}>
                        <input
                          type="radio"
                          name="staffWorkArrangement"
                          value={option}
                          checked={workArrangement === option}
                          onChange={() => {
                            setWorkArrangement(option);
                            setError("");
                          }}
                          required
                          className="h-4 w-4 flex-none accent-[#0c2a6c]"
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Preferred work location" htmlFor="staff-preferredLocation">
                    <Input
                      id="staff-preferredLocation"
                      value={form.preferredLocation}
                      onChange={(e) => setField("preferredLocation", e.target.value)}
                      placeholder="e.g. Abuja, Lagos, Any location"
                      maxLength={200}
                    />
                  </Field>
                  <Field label="When can you start?" htmlFor="staff-availability" required>
                    <select
                      id="staff-availability"
                      className={selectClass}
                      value={availability}
                      onChange={(e) => {
                        setAvailability(e.target.value);
                        setError("");
                      }}
                      required
                    >
                      <option value="">Choose availability</option>
                      {AVAILABILITY_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field
                    label="Expected monthly salary (₦)"
                    htmlFor="staff-expectedSalary"
                    hint="Optional. Enter the monthly amount you have in mind."
                  >
                    <Input
                      id="staff-expectedSalary"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={100000000}
                      step={1000}
                      value={form.expectedSalary}
                      onChange={(e) => setField("expectedSalary", e.target.value)}
                      placeholder="e.g. 180000"
                    />
                  </Field>
                  <Field label="Years of experience" htmlFor="staff-yearsExperience">
                    <Input
                      id="staff-yearsExperience"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={80}
                      step={1}
                      value={form.yearsExperience}
                      onChange={(e) => setField("yearsExperience", e.target.value)}
                      placeholder="e.g. 3"
                    />
                  </Field>
                </div>
              </fieldset>

              <fieldset className="space-y-5 border-t border-[#d8dfe7] pt-7">
                <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-[#556175]">
                  Experience &amp; skills
                </legend>
                <UploadField
                  id="staff-resume"
                  label="Resume / CV"
                  required={professionalRoleSelected}
                  kind="document"
                  folder="staff-resumes"
                  accept=".pdf,.doc,.docx"
                  value={resume}
                  onChange={setResume}
                  hint={
                    professionalRoleSelected
                      ? "Required for the professional role(s) you selected. Upload a PDF or Word document, up to 5MB."
                      : "Required for beauty & wellness and corporate professional roles; optional for other roles. PDF or Word document, up to 5MB."
                  }
                />
                <Field
                  label="Skills"
                  htmlFor="staff-skills"
                  hint="Separate each skill with a comma or a new line."
                >
                  <Textarea
                    id="staff-skills"
                    value={form.skills}
                    onChange={(e) => setField("skills", e.target.value)}
                    placeholder="e.g. Child care, cooking, cleaning, laundry, driving"
                    rows={3}
                    maxLength={2000}
                  />
                </Field>
                <Field label="Work experience summary" htmlFor="staff-experienceSummary">
                  <Textarea
                    id="staff-experienceSummary"
                    value={form.experienceSummary}
                    onChange={(e) => setField("experienceSummary", e.target.value)}
                    placeholder="Tell us about the roles you have done and what you handled."
                    rows={4}
                    maxLength={6000}
                  />
                </Field>
                <Field label="Qualifications / education" htmlFor="staff-qualifications">
                  <Textarea
                    id="staff-qualifications"
                    value={form.qualifications}
                    onChange={(e) => setField("qualifications", e.target.value)}
                    placeholder="Schools, training, certificates, or other qualifications"
                    rows={3}
                    maxLength={2000}
                  />
                </Field>
              </fieldset>

              <fieldset className="space-y-5 border-t border-[#d8dfe7] pt-7">
                <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-[#556175]">
                  Referee (optional)
                </legend>
                <div className="grid gap-5 sm:grid-cols-3">
                  <Field label="Referee name" htmlFor="staff-refereeName">
                    <Input
                      id="staff-refereeName"
                      value={form.refereeName}
                      onChange={(e) => setField("refereeName", e.target.value)}
                      placeholder="Full name"
                      maxLength={150}
                    />
                  </Field>
                  <Field label="Referee phone" htmlFor="staff-refereePhone">
                    <Input
                      id="staff-refereePhone"
                      type="tel"
                      value={form.refereePhone}
                      onChange={(e) => setField("refereePhone", e.target.value)}
                      placeholder="Phone number"
                      maxLength={40}
                    />
                  </Field>
                  <Field label="Relationship" htmlFor="staff-refereeRelationship">
                    <Input
                      id="staff-refereeRelationship"
                      value={form.refereeRelationship}
                      onChange={(e) => setField("refereeRelationship", e.target.value)}
                      placeholder="e.g. Former employer"
                      maxLength={120}
                    />
                  </Field>
                </div>
              </fieldset>

              <div className="border-t border-[#d8dfe7] pt-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#556175]">
                  Declaration
                </p>
                <div className="mt-4 rounded-md border border-[#d8dfe7] bg-[#e7effc] p-4 text-sm leading-7 text-[#556175]">
                  I,{" "}
                  <span
                    aria-live="polite"
                    className={cn(
                      "inline font-semibold",
                      declarationAccepted && declarationName
                        ? "font-display text-base text-[#0a1628]"
                        : "tracking-tight text-[#8a9592]",
                    )}
                  >
                    {declarationAccepted && declarationName ? declarationName : "________________"}
                  </span>
                  , declare that the information provided is accurate and true. I accept full
                  responsibility for any false information according to Nigerian law.
                </div>
                <label
                  htmlFor="staff-declarationAccepted"
                  className={cn(
                    "mt-4 flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors",
                    declarationAccepted
                      ? "border-[#0c2a6c] bg-[#e7effb]"
                      : "border-[#d8dfe7] bg-[#fdfeff] hover:border-[#5273b5]",
                  )}
                >
                  <input
                    id="staff-declarationAccepted"
                    name="staff-declarationAccepted"
                    type="checkbox"
                    checked={declarationAccepted}
                    onChange={(e) => {
                      setDeclarationAccepted(e.target.checked);
                      setError("");
                    }}
                    required
                    className="mt-1 h-5 w-5 flex-none accent-[#0c2a6c]"
                  />
                  <span className="text-sm leading-7 text-[#0a1628]">
                    I sign and agree to this declaration, and confirm that the information provided
                    is accurate and true.
                  </span>
                </label>
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  <Field label="Date" htmlFor="staff-declarationDate">
                    <Input
                      id="staff-declarationDate"
                      value={formatLongDate(today)}
                      readOnly
                      className="bg-[#e7effb]"
                    />
                  </Field>
                </div>
              </div>

              <div className="hidden" aria-hidden="true">
                <label htmlFor="staff-company-website">Leave this field empty</label>
                <input
                  id="staff-company-website"
                  name="staff-company-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="space-y-4 border-t border-[#d8dfe7] pt-7">
                <div className="rounded-md bg-[#e7effc] p-4 text-xs leading-6 text-[#556175]">
                  Your registration is stored privately for Beryl Technology Ltd. We will contact
                  you using the details provided when a suitable opportunity comes up.
                </div>
                {error ? (
                  <p
                    role="alert"
                    className="rounded-md border border-[#f1c4c4] bg-[#fff5f4] px-4 py-3 text-sm text-[#b91c1c]"
                  >
                    {error}
                  </p>
                ) : null}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Button type="submit" size="lg" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Submitting registration...
                      </>
                    ) : (
                      "Submit staff registration"
                    )}
                  </Button>
                  <p className="text-xs leading-5 text-[#556175]">
                    Your details stay private with the Beryl team.
                  </p>
                </div>
              </div>
            </div>
          </form>
        )}

        {!submitted ? (
          <p className="mt-6 text-center text-sm text-[#556175]">
            Need help? Call{" "}
            <a href={siteConfig.phoneHref} className="font-medium text-[#0c2a6c] hover:underline">
              {siteConfig.phone}
            </a>{" "}
            or email{" "}
            <a href={siteConfig.emailHref} className="font-medium text-[#0c2a6c] hover:underline">
              {siteConfig.email}
            </a>
            .
          </p>
        ) : null}
      </div>
    </div>
  );
}
