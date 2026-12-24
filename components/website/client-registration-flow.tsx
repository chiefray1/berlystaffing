"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ClientSopDocument } from "@/components/website/client-sop";
import { UploadField, type UploadedFile } from "@/components/website/upload-field";
import { CLIENT_SOP_REFERENCE } from "@/lib/content/client-sop";
import {
  COMMUNICATION_OPTIONS,
  SCOPE_LABELS,
  SERVICE_OPTIONS,
  STAFF_CATEGORY_OPTIONS,
  TITLE_OPTIONS,
} from "@/lib/content/client-registration";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const selectClass =
  "flex h-11 w-full rounded-md border border-[#d8dfe7] bg-[#fdfeff] px-4 py-2 text-sm text-[#0a1628] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5273b5] focus-visible:border-[#5273b5]";

type Step = "sop" | "form" | "success";

type FormFields = {
  title: string;
  fullName: string;
  workAddress: string;
  houseAddress: string;
  nin: string;
  stateOfOrigin: string;
  lga: string;
  phone: string;
  alternatePhone: string;
  email: string;
  otherStaffCategory: string;
  houseType: string;
  numberOfWards: string;
  householdSize: string;
  firstChildAge: string;
  lastChildAge: string;
  churchFellowship: string;
};

const emptyForm: FormFields = {
  title: "",
  fullName: "",
  workAddress: "",
  houseAddress: "",
  nin: "",
  stateOfOrigin: "",
  lga: "",
  phone: "",
  alternatePhone: "",
  email: "",
  otherStaffCategory: "",
  houseType: "",
  numberOfWards: "",
  householdSize: "",
  firstChildAge: "",
  lastChildAge: "",
  churchFellowship: "",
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

function toggleOption(
  value: string,
  list: string[],
  setList: (next: string[]) => void,
) {
  setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
}

function StepIndicator({ step }: { step: Step }) {
  const sopDone = step === "form" || step === "success";
  const formDone = step === "success";
  return (
    <ol
      aria-label="Registration progress"
      className="mb-6 flex flex-wrap items-center gap-2 text-sm"
    >
      <li
        className={cn(
          "inline-flex items-center gap-2 rounded-md border px-3 py-1.5 font-medium",
          sopDone
            ? "border-[#b8c9e8] bg-[#e7effb] text-[#0c2a6c]"
            : "border-[#0c2a6c] bg-[#fdfeff] text-[#0a1628]",
        )}
      >
        {sopDone ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#e7effb] text-xs font-bold text-[#0c2a6c]">
            1
          </span>
        )}
        Read &amp; accept SOP
      </li>
      <li aria-hidden="true" className="h-px w-6 bg-[#d8dfe7]" />
      <li
        className={cn(
          "inline-flex items-center gap-2 rounded-md border px-3 py-1.5 font-medium",
          step === "form" || formDone
            ? "border-[#0c2a6c] bg-[#fdfeff] text-[#0a1628]"
            : "border-[#d8dfe7] bg-[#fdfeff] text-[#556175]",
        )}
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#e7effb] text-xs font-bold text-[#0c2a6c]">
          2
        </span>
        Client registration form
      </li>
    </ol>
  );
}

export function ClientRegistrationFlow({ today }: { today: string }) {
  const [step, setStep] = useState<Step>("sop");
  const [agreed, setAgreed] = useState(false);
  const [services, setServices] = useState<string[]>([]);
  const [staffCategories, setStaffCategories] = useState<string[]>([]);
  const [preferredCommunication, setPreferredCommunication] = useState<string[]>([]);
  const [scopeOfJob, setScopeOfJob] = useState<string[]>(() =>
    Array<string>(SCOPE_LABELS.length).fill(""),
  );
  const [form, setForm] = useState<FormFields>(emptyForm);
  const [passport, setPassport] = useState<UploadedFile | null>(null);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState("");
  const flowRef = useRef<HTMLDivElement>(null);
  const didMount = useRef(false);
  const declarationName = [form.title, form.fullName.trim()].filter(Boolean).join(" ");

  // Scroll to the top of the flow after the new step has rendered, keeping the
  // progress indicator clear of the sticky site header.
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    const frame = requestAnimationFrame(() => {
      const el = flowRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  }, [step]);

  function setField(key: keyof FormFields, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateScope(index: number, value: string) {
    setScopeOfJob((prev) => prev.map((item, i) => (i === index ? value : item)));
  }

  function continueToForm() {
    if (!agreed) return;
    setError("");
    setStep("form");
  }

  function backToSop() {
    setError("");
    setStep("sop");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!agreed) {
      setError("Please read and agree to the Client SOP before submitting your registration.");
      setStep("sop");
      return;
    }

    const missing: string[] = [];
    const ninDigits = form.nin.replace(/\D/g, "");
    if (!form.workAddress.trim()) missing.push("office/work address");
    if (!form.houseAddress.trim()) missing.push("house address");
    if (!ninDigits) missing.push("National Identification Number (NIN)");
    if (!passport) missing.push("passport photograph");
    if (services.length === 0) missing.push("type of service required");
    if (staffCategories.length === 0 && !form.otherStaffCategory.trim()) {
      missing.push("categories of staff required");
    }
    if (preferredCommunication.length === 0) missing.push("preferred communication method");
    if (!declarationAccepted) missing.push("declaration acknowledgement");
    if (missing.length > 0) {
      setError(`Please complete: ${missing.join(", ")}.`);
      return;
    }
    if (ninDigits.length !== 11) {
      setError("Please enter a valid 11-digit National Identification Number (NIN).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/client-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          nin: ninDigits,
          passportUrl: passport?.url || "",
          numberOfWards: form.numberOfWards === "" ? undefined : Number(form.numberOfWards),
          householdSize: form.householdSize === "" ? undefined : Number(form.householdSize),
          services,
          staffCategories,
          preferredCommunication,
          scopeOfJob: scopeOfJob.map((item) => item.trim()).filter(Boolean),
          declarationAccepted: true,
          sopAgreed: true,
          website: honeypot,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Unable to submit your registration.");
      setReference(data.reference || "");
      setStep("success");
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
        {step !== "success" ? <StepIndicator step={step} /> : null}

        {step === "sop" ? (
          <>
            <ClientSopDocument />

            <section
              aria-labelledby="sop-acknowledgement-title"
              className="surface mt-6 p-6 sm:p-8"
            >
              <p className="section-kicker">Client acknowledgement</p>
              <h2
                id="sop-acknowledgement-title"
                className="font-display text-2xl leading-snug text-[#0a1628] sm:text-3xl"
              >
                Agree to the SOP to continue
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#556175]">
                Please read the Standard Operating Procedure above. Once you tick the box below, the
                Client Registration Form will open for you to complete.
              </p>

              <label
                htmlFor="sop-agree"
                className={cn(
                  "mt-5 flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors",
                  agreed
                    ? "border-[#0c2a6c] bg-[#e7effb]"
                    : "border-[#d8dfe7] bg-[#fdfeff] hover:border-[#5273b5]",
                )}
              >
                <input
                  id="sop-agree"
                  name="sop-agree"
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setAgreed(checked);
                    setError("");
                    if (checked) {
                      // Agreeing to the SOP opens the Client Registration Form.
                      setStep("form");
                    }
                  }}
                  className="mt-1 h-5 w-5 flex-none accent-[#0c2a6c]"
                />
                <span className="text-sm leading-7 text-[#0a1628]">
                  I have read, understood, and agree to the above SOP and Conditions of Service, and
                  hereby engage Beryl Technology Ltd under the Direct Staffing Model.
                </span>
              </label>

              {error ? (
                <p role="alert" className="mt-4 text-sm text-[#b91c1c]">
                  {error}
                </p>
              ) : null}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                {agreed ? (
                  <>
                    <Button type="button" size="lg" onClick={continueToForm}>
                      Continue to registration form <ArrowRight className="h-4 w-4" />
                    </Button>
                    <p className="inline-flex items-center gap-2 text-sm font-medium text-[#0c2a6c]">
                      <ShieldCheck className="h-4 w-4" /> SOP accepted — the registration form is ready.
                    </p>
                  </>
                ) : (
                  <p className="inline-flex items-center gap-2 text-sm text-[#556175]">
                    <ShieldCheck className="h-4 w-4 text-[#0c2a6c]" /> Tick the acknowledgement box above
                    and the Client Registration Form will open for you to complete.
                  </p>
                )}
              </div>
            </section>
          </>
        ) : null}

        {step === "form" ? (
          <form
            id="client-registration-form"
            onSubmit={submit}
            className="surface p-6 sm:p-8 md:p-10"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#d8dfe7] pb-6">
              <div>
                <p className="section-kicker">Client registration form</p>
                <h2 className="font-display text-3xl leading-tight text-[#0a1628] sm:text-4xl">
                  Tell us about your staffing needs.
                </h2>
                <p className="mt-2 text-sm text-[#556175]">Date: {formatLongDate(today)}</p>
              </div>
              <div className="flex flex-col items-start gap-2 sm:items-end">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#b8c9e8] bg-[#e7effb] px-3 py-1.5 text-xs font-semibold text-[#0c2a6c]">
                  <ShieldCheck className="h-3.5 w-3.5" /> SOP accepted · Ref: {CLIENT_SOP_REFERENCE}
                </span>
                <button
                  type="button"
                  onClick={backToSop}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0c2a6c] underline-offset-4 hover:underline"
                >
                  <ChevronLeft className="h-4 w-4" /> Back to SOP
                </button>
              </div>
            </div>

            <div className="mt-7 space-y-7">
              <div className="space-y-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#556175]">
                  Client details
                </p>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Title" htmlFor="title" required>
                    <select
                      id="title"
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
                  <Field label="Full name" htmlFor="fullName" required>
                    <Input
                      id="fullName"
                      value={form.fullName}
                      onChange={(e) => setField("fullName", e.target.value)}
                      placeholder="Your full name"
                      autoComplete="name"
                      maxLength={150}
                      required
                    />
                  </Field>
                  <Field
                    label="Office / work address"
                    htmlFor="workAddress"
                    required
                    className="sm:col-span-2"
                  >
                    <Input
                      id="workAddress"
                      value={form.workAddress}
                      onChange={(e) => setField("workAddress", e.target.value)}
                      placeholder="Office, organisation or workplace address"
                      autoComplete="organization"
                      maxLength={300}
                      required
                    />
                  </Field>
                  <Field
                    label="House address"
                    htmlFor="houseAddress"
                    required
                    hint="Your home address, or the residence where staff will be working."
                    className="sm:col-span-2"
                  >
                    <Input
                      id="houseAddress"
                      value={form.houseAddress}
                      onChange={(e) => setField("houseAddress", e.target.value)}
                      placeholder="House address"
                      autoComplete="street-address"
                      maxLength={300}
                      required
                    />
                  </Field>
                  <Field
                    label="National Identification Number (NIN)"
                    htmlFor="nin"
                    required
                    hint="Enter your 11-digit NIN."
                    className="sm:col-span-2"
                  >
                    <Input
                      id="nin"
                      inputMode="numeric"
                      value={form.nin}
                      onChange={(e) =>
                        setField("nin", e.target.value.replace(/\D/g, "").slice(0, 11))
                      }
                      placeholder="e.g. 12345678901"
                      maxLength={11}
                      required
                    />
                  </Field>
                  <Field label="State of origin" htmlFor="stateOfOrigin">
                    <Input
                      id="stateOfOrigin"
                      value={form.stateOfOrigin}
                      onChange={(e) => setField("stateOfOrigin", e.target.value)}
                      placeholder="State"
                      maxLength={100}
                    />
                  </Field>
                  <Field label="LGA" htmlFor="lga">
                    <Input
                      id="lga"
                      value={form.lga}
                      onChange={(e) => setField("lga", e.target.value)}
                      placeholder="Local Government Area"
                      maxLength={100}
                    />
                  </Field>
                  <Field label="Phone number" htmlFor="phone" required>
                    <Input
                      id="phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setField("phone", e.target.value)}
                      placeholder="0903 390 5066"
                      autoComplete="tel"
                      maxLength={40}
                      required
                    />
                  </Field>
                  <Field label="Alternate phone number" htmlFor="alternatePhone">
                    <Input
                      id="alternatePhone"
                      type="tel"
                      value={form.alternatePhone}
                      onChange={(e) => setField("alternatePhone", e.target.value)}
                      placeholder="Second phone number"
                      maxLength={40}
                    />
                  </Field>
                  <Field label="Email address" htmlFor="email" className="sm:col-span-2" required>
                    <Input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setField("email", e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      maxLength={200}
                      required
                    />
                  </Field>
                  <UploadField
                    id="passport"
                    label="Passport photograph"
                    required
                    kind="image"
                    folder="client-passports"
                    accept=".jpg,.jpeg,.png"
                    preview
                    value={passport}
                    onChange={setPassport}
                    className="sm:col-span-2"
                    hint="Upload a clear passport photograph for identity verification (JPEG or PNG, up to 5MB)."
                  />
                </div>
              </div>

              <fieldset className="border-t border-[#d8dfe7] pt-7">
                <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-[#556175]">
                  Type of service required <span className="text-[#f22c2d]">*</span>
                </legend>
                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  {SERVICE_OPTIONS.map((option) => (
                    <label key={option} className={optionCardClass(services.includes(option))}>
                      <input
                        type="checkbox"
                        checked={services.includes(option)}
                        onChange={() => toggleOption(option, services, setServices)}
                        className="h-4 w-4 flex-none accent-[#0c2a6c]"
                      />
                      {option}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="border-t border-[#d8dfe7] pt-7">
                <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-[#556175]">
                  Categories of staff required <span className="text-[#f22c2d]">*</span>
                </legend>
                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  {STAFF_CATEGORY_OPTIONS.map((option) => (
                    <label
                      key={option}
                      className={optionCardClass(staffCategories.includes(option))}
                    >
                      <input
                        type="checkbox"
                        checked={staffCategories.includes(option)}
                        onChange={() =>
                          toggleOption(option, staffCategories, setStaffCategories)
                        }
                        className="h-4 w-4 flex-none accent-[#0c2a6c]"
                      />
                      {option}
                    </label>
                  ))}
                </div>
                <div className="mt-4">
                  <Field label="Other categories or details" htmlFor="otherStaffCategory">
                    <Input
                      id="otherStaffCategory"
                      value={form.otherStaffCategory}
                      onChange={(e) => setField("otherStaffCategory", e.target.value)}
                      placeholder="e.g. Butler, Caregiver, or specific requirements"
                      maxLength={200}
                    />
                  </Field>
                </div>
              </fieldset>

              <div className="space-y-5 border-t border-[#d8dfe7] pt-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#556175]">
                  Household details
                </p>
                <p className="text-sm leading-6 text-[#556175]">
                  For caregivers or nanny roles, the ages of the children will be specified for
                  clarity of our selection process.
                </p>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Type of house" htmlFor="houseType">
                    <Input
                      id="houseType"
                      value={form.houseType}
                      onChange={(e) => setField("houseType", e.target.value)}
                      placeholder="e.g. Duplex, flat, bungalow"
                      maxLength={120}
                    />
                  </Field>
                  <Field
                    label="Number of wards"
                    htmlFor="numberOfWards"
                    hint="Children or wards in the household."
                  >
                    <Input
                      id="numberOfWards"
                      type="number"
                      min={0}
                      max={50}
                      value={form.numberOfWards}
                      onChange={(e) => setField("numberOfWards", e.target.value)}
                      placeholder="e.g. 2"
                    />
                  </Field>
                  <Field label="Household size" htmlFor="householdSize">
                    <Input
                      id="householdSize"
                      type="number"
                      min={0}
                      max={500}
                      value={form.householdSize}
                      onChange={(e) => setField("householdSize", e.target.value)}
                      placeholder="e.g. 5"
                    />
                  </Field>
                  <div className="hidden sm:block" aria-hidden="true" />
                  <Field label="Age of first child" htmlFor="firstChildAge">
                    <Input
                      id="firstChildAge"
                      value={form.firstChildAge}
                      onChange={(e) => setField("firstChildAge", e.target.value)}
                      placeholder="e.g. 2 years"
                      maxLength={40}
                    />
                  </Field>
                  <Field label="Age of last child" htmlFor="lastChildAge">
                    <Input
                      id="lastChildAge"
                      value={form.lastChildAge}
                      onChange={(e) => setField("lastChildAge", e.target.value)}
                      placeholder="e.g. 8 years"
                      maxLength={40}
                    />
                  </Field>
                </div>
              </div>

              <fieldset className="border-t border-[#d8dfe7] pt-7">
                <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-[#556175]">
                  Scope of the job
                </legend>
                <p className="mt-2 text-sm leading-6 text-[#556175]">
                  Kindly list the scope of the work required in your home or space.
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {SCOPE_LABELS.map((label, index) => (
                    <Field key={label} label={`${label}.`} htmlFor={`scope-${index}`}>
                      <Input
                        id={`scope-${index}`}
                        value={scopeOfJob[index]}
                        onChange={(e) => updateScope(index, e.target.value)}
                        placeholder="Describe a duty or responsibility"
                        maxLength={300}
                      />
                    </Field>
                  ))}
                </div>
              </fieldset>

              <fieldset className="border-t border-[#d8dfe7] pt-7">
                <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-[#556175]">
                  Preferred communication method <span className="text-[#f22c2d]">*</span>
                </legend>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {COMMUNICATION_OPTIONS.map((option) => (
                    <label
                      key={option}
                      className={optionCardClass(preferredCommunication.includes(option))}
                    >
                      <input
                        type="checkbox"
                        checked={preferredCommunication.includes(option)}
                        onChange={() =>
                          toggleOption(
                            option,
                            preferredCommunication,
                            setPreferredCommunication,
                          )
                        }
                        className="h-4 w-4 flex-none accent-[#0c2a6c]"
                      />
                      {option}
                    </label>
                  ))}
                </div>
                <div className="mt-5">
                  <p className="text-sm font-medium text-[#0a1628]">
                    Do you prefer staff fellowshipping in your denomination or church?
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {["Yes", "No"].map((option) => (
                      <label
                        key={option}
                        className={cn(
                          optionCardClass(form.churchFellowship === option),
                          "min-w-[96px] justify-center",
                        )}
                      >
                        <input
                          type="radio"
                          name="churchFellowship"
                          value={option}
                          checked={form.churchFellowship === option}
                          onChange={() => setField("churchFellowship", option)}
                          className="h-4 w-4 flex-none accent-[#0c2a6c]"
                        />
                        {option}
                      </label>
                    ))}
                  </div>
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
                  htmlFor="declarationAccepted"
                  className={cn(
                    "mt-4 flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors",
                    declarationAccepted
                      ? "border-[#0c2a6c] bg-[#e7effb]"
                      : "border-[#d8dfe7] bg-[#fdfeff] hover:border-[#5273b5]",
                  )}
                >
                  <input
                    id="declarationAccepted"
                    name="declarationAccepted"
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
                    I sign and agree to this declaration, and confirm that the information provided is
                    accurate and true.
                  </span>
                </label>
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  <Field label="Date" htmlFor="declarationDate">
                    <Input
                      id="declarationDate"
                      value={formatLongDate(today)}
                      readOnly
                      className="bg-[#e7effb]"
                    />
                  </Field>
                </div>
              </div>

              <div className="hidden" aria-hidden="true">
                <label htmlFor="company-website">Leave this field empty</label>
                <input
                  id="company-website"
                  name="company-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="space-y-4 border-t border-[#d8dfe7] pt-7">
                <div className="rounded-md bg-[#e7effc] p-4 text-xs leading-6 text-[#556175]">
                  Your registration is stored privately for Beryl Technology Ltd. We will contact you
                  using the details provided to confirm your requirements.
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
                      "Submit client registration"
                    )}
                  </Button>
                  <p className="text-xs leading-5 text-[#556175]">
                    SOP agreed · Ref: {CLIENT_SOP_REFERENCE}
                  </p>
                </div>
              </div>
            </div>
          </form>
        ) : null}

        {step === "success" ? (
          <div className="surface flex flex-col items-center p-8 text-center sm:p-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e7effb] text-[#0c2a6c]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <p className="section-kicker mt-6">Client registration</p>
            <h2 className="font-display text-3xl leading-tight text-[#0a1628] sm:text-4xl">
              Client registration received.
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-8 text-[#556175]">
              Thank you{form.fullName ? `, ${form.title} ${form.fullName}` : ""}. Your Client
              Registration Form is with Beryl Technology Ltd. A coordinator will review your details
              and contact you using the information you provided.
            </p>
            {reference ? (
              <p className="mt-5 rounded-md bg-[#e7effb] px-5 py-2.5 text-sm text-[#556175]">
                Registration reference:{" "}
                <span className="font-semibold text-[#0a1628]">{reference}</span>
              </p>
            ) : null}
            <p className="mt-3 text-xs text-[#556175]">
              SOP acknowledged · Ref: {CLIENT_SOP_REFERENCE} · {formatLongDate(today)}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link href="/client-portal">Go to client portal</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/clients">Back to clients page</Link>
              </Button>
            </div>
          </div>
        ) : null}

        {step !== "success" ? (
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
