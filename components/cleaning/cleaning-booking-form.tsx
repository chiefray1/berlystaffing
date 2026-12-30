"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  Phone,
} from "lucide-react";
import {
  CLEANING_SERVICE_EVENT,
  CLEANING_SERVICE_VALUES,
  PROPERTY_TYPES,
  cleaningConfig,
  cleaningServiceGroupName,
  cleaningServiceGroups,
  cleaningServiceLabel,
  cleaningWhatsAppUrl,
} from "@/lib/content/cleaning";
import { cn } from "@/lib/utils";
import { WhatsAppIcon } from "./icons";

type FormFields = {
  fullName: string;
  phone: string;
  email: string;
  service: string;
  propertyLocation: string;
  propertyType: string;
  bedrooms: string;
  bathrooms: string;
  preferredDate: string;
  instructions: string;
  website: string;
};

type FieldErrors = Partial<Record<keyof FormFields, string>>;

const EMPTY_FORM: FormFields = {
  fullName: "",
  phone: "",
  email: "",
  service: "",
  propertyLocation: "",
  propertyType: "",
  bedrooms: "",
  bathrooms: "",
  preferredDate: "",
  instructions: "",
  website: "",
};

// Use the same Abuja (Africa/Lagos) calendar day the booking API validates against.
function lagosTodayIso() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const year = get("year");
  const month = get("month");
  const day = get("day");
  if (year && month && day) return `${year}-${month}-${day}`;
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function formatReadableDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function validate(form: FormFields, today: string): FieldErrors {
  const errors: FieldErrors = {};
  if (form.fullName.trim().length < 2) errors.fullName = "Please enter your full name.";

  const phone = form.phone.trim();
  const digits = phone.replace(/\D/g, "");
  if (!phone) errors.phone = "Please enter your phone number.";
  else if (!/^[+0-9()\-.\s]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
    errors.phone = "Enter a valid phone number, e.g. 0810 915 2090.";
  }

  if (!form.email.trim()) errors.email = "Please enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
    errors.email = "Enter a valid email address, e.g. name@example.com.";
  }

  if (!(CLEANING_SERVICE_VALUES as readonly string[]).includes(form.service)) {
    errors.service = "Choose the service you need.";
  }
  if (form.propertyLocation.trim().length < 3) {
    errors.propertyLocation = "Enter the property location (area or address).";
  }
  if (!(PROPERTY_TYPES as readonly string[]).includes(form.propertyType)) {
    errors.propertyType = "Choose the property type.";
  }

  (["bedrooms", "bathrooms"] as const).forEach((key) => {
    const raw = form[key].trim();
    if (raw === "") return;
    const value = Number(raw);
    if (!Number.isInteger(value) || value < 0 || value > 50) {
      errors[key] = "Enter a whole number from 0 to 50.";
    }
  });

  if (!form.preferredDate) errors.preferredDate = "Choose your preferred service date.";
  else if (form.preferredDate < today) errors.preferredDate = "Please choose today or a future date.";

  if (form.instructions.length > 3000) {
    errors.instructions = "Please keep instructions under 3000 characters.";
  }
  return errors;
}

function buildWhatsAppMessage(form: FormFields, reference: string) {
  const lines = [
    "Hello Beryl Cleaning & Fumigation, I just submitted a booking request.",
    reference ? `Reference: ${reference}` : "",
    `Name: ${form.fullName.trim()}`,
    `Service: ${cleaningServiceLabel(form.service)}`,
    `Property: ${form.propertyType} — ${form.propertyLocation.trim()}`,
    form.bedrooms.trim() ? `Bedrooms: ${form.bedrooms.trim()}` : "",
    form.bathrooms.trim() ? `Bathrooms: ${form.bathrooms.trim()}` : "",
    `Preferred date: ${formatReadableDate(form.preferredDate)}`,
    form.instructions.trim() ? `Additional instructions: ${form.instructions.trim()}` : "",
  ];
  return lines.filter(Boolean).join("\n");
}

function Field({
  id,
  label,
  required = false,
  error,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-semibold text-cl-navy">
        {label}{" "}
        {required ? (
          <span className="text-cl-green" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="text-xs font-normal text-cl-muted">(optional)</span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium leading-5 text-[#b42318]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs leading-5 text-cl-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, error?: string, hint?: string) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

function subscribeToClock() {
  return () => {};
}

export function CleaningBookingForm() {
  const [form, setForm] = useState<FormFields>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [submitError, setSubmitError] = useState("");
  const [reference, setReference] = useState("");
  const [submitted, setSubmitted] = useState<FormFields | null>(null);
  // Empty during SSR/hydration, then today's date in Abuja (Africa/Lagos) on the client.
  const minDate = useSyncExternalStore(subscribeToClock, lagosTodayIso, () => "");
  const rootRef = useRef<HTMLDivElement>(null);

  // Service cards on the page can pre-select a service in this dropdown.
  useEffect(() => {
    function onSelectService(event: Event) {
      const detail = (event as CustomEvent<string>).detail;
      if (typeof detail !== "string") return;
      if (!(CLEANING_SERVICE_VALUES as readonly string[]).includes(detail)) return;
      setForm((prev) => ({ ...prev, service: detail }));
      setErrors((prev) => {
        if (!prev.service) return prev;
        const next = { ...prev };
        delete next.service;
        return next;
      });
    }
    window.addEventListener(CLEANING_SERVICE_EVENT, onSelectService);
    return () => window.removeEventListener(CLEANING_SERVICE_EVENT, onSelectService);
  }, []);

  useEffect(() => {
    if (status !== "success" || !rootRef.current) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = window.requestAnimationFrame(() => {
      rootRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [status]);

  function update<K extends keyof FormFields>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setErrors({});
    setSubmitError("");
    setReference("");
    setSubmitted(null);
    setStatus("idle");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    const today = lagosTodayIso();
    const nextErrors = validate(form, today);
    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      const field = document.getElementById(`cleaning-${firstError}`);
      field?.focus();
      return;
    }

    setStatus("submitting");
    try {
      const response = await fetch("/api/public/cleaning-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          bedrooms: form.bedrooms.trim() === "" ? null : Number(form.bedrooms),
          bathrooms: form.bathrooms.trim() === "" ? null : Number(form.bathrooms),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          data.error ||
            "Unable to submit your booking request right now. Please call or WhatsApp us and we'll help you directly.",
        );
      }
      setReference(typeof data.reference === "string" ? data.reference : "");
      setSubmitted({ ...form });
      setStatus("success");
    } catch (error) {
      setSubmitError(
        error instanceof Error && error.message
          ? error.message
          : "Something went wrong. Please try again or call us.",
      );
      setStatus("idle");
    }
  }

  if (status === "success" && submitted) {
    const firstName = submitted.fullName.trim().split(/\s+/)[0] || "there";
    const whatsappUrl = cleaningWhatsAppUrl(buildWhatsAppMessage(submitted, reference));
    return (
      <div ref={rootRef} className="flex min-h-full flex-col justify-center p-6 sm:p-8 lg:p-10">
        <div role="status" aria-live="polite">
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-cl-green-soft text-cl-green">
            <CheckCircle2 className="size-8" aria-hidden="true" />
          </span>
          <h3 className="mt-5 text-[1.7rem] font-bold leading-tight tracking-tight text-cl-navy sm:text-[2rem]">
            Booking request received!
          </h3>
          <p className="mt-3 text-[15px] leading-7 text-cl-muted">
            Thank you, {firstName}. Our team will call or WhatsApp you shortly to confirm the
            service details, price and time.
          </p>

          {reference ? (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-cl-green-soft px-4 py-2 text-sm text-cl-navy">
              <span className="font-semibold">Booking reference:</span>{" "}
              <span className="font-bold tracking-wide text-cl-green-dark">{reference}</span>
            </p>
          ) : null}

          <dl className="mt-6 grid gap-3 rounded-2xl border border-cl-line bg-cl-grey p-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-cl-muted">Service</dt>
              <dd className="mt-1 font-semibold text-cl-navy">{cleaningServiceLabel(submitted.service)}</dd>
              <dd className="text-xs text-cl-muted">{cleaningServiceGroupName(submitted.service)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-cl-muted">Preferred date</dt>
              <dd className="mt-1 font-semibold text-cl-navy">{formatReadableDate(submitted.preferredDate)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-cl-muted">Property</dt>
              <dd className="mt-1 font-semibold text-cl-navy">
                {submitted.propertyType} &middot; {submitted.propertyLocation}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-7 space-y-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#1faa59] px-6 text-sm font-semibold text-white shadow-sm shadow-[#1faa59]/25 transition-colors hover:bg-[#188f4a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1faa59] focus-visible:ring-offset-2"
          >
            <WhatsAppIcon className="size-5" />
            Continue on WhatsApp
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <p className="text-center text-xs leading-5 text-cl-muted">
            Continue on WhatsApp to send your booking summary straight to our team for a faster reply.
          </p>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-cl-line pt-5 text-sm sm:flex-row">
          <a
            href={cleaningConfig.phoneHref}
            className="inline-flex items-center gap-2 font-semibold text-cl-navy transition-colors hover:text-cl-green"
          >
            <Phone className="size-4 text-cl-green" aria-hidden="true" />
            Prefer to talk? Call {cleaningConfig.phoneDisplay}
          </a>
          <button
            type="button"
            onClick={resetForm}
            className="font-semibold text-cl-green underline-offset-4 transition-colors hover:text-cl-green-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green rounded"
          >
            Make another booking
          </button>
        </div>
      </div>
    );
  }

  const submitting = status === "submitting";

  return (
    <div ref={rootRef} className="p-6 sm:p-8 lg:p-10">
      <h3 className="text-lg font-bold text-cl-navy">Booking request</h3>
      <p className="mt-1 text-sm leading-6 text-cl-muted">
        Fill in your details and we&rsquo;ll get back to you to confirm. Fields marked{" "}
        <span className="font-semibold text-cl-green">*</span> are required.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="cleaning-fullName" label="Full name" required error={errors.fullName} className="sm:col-span-2">
            <input
              id="cleaning-fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder="e.g. Amina Yusuf"
              value={form.fullName}
              onChange={(event) => update("fullName", event.target.value)}
              aria-required="true"
              aria-invalid={errors.fullName ? "true" : undefined}
              aria-describedby={describedBy("cleaning-fullName", errors.fullName)}
              className="cl-field"
            />
          </Field>

          <Field id="cleaning-phone" label="Phone number" required error={errors.phone}>
            <input
              id="cleaning-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="e.g. 0810 915 2090"
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              aria-required="true"
              aria-invalid={errors.phone ? "true" : undefined}
              aria-describedby={describedBy("cleaning-phone", errors.phone)}
              className="cl-field"
            />
          </Field>

          <Field id="cleaning-email" label="Email address" required error={errors.email}>
            <input
              id="cleaning-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              aria-required="true"
              aria-invalid={errors.email ? "true" : undefined}
              aria-describedby={describedBy("cleaning-email", errors.email)}
              className="cl-field"
            />
          </Field>

          <Field id="cleaning-service" label="Service required" required error={errors.service} className="sm:col-span-2">
            <select
              id="cleaning-service"
              name="service"
              value={form.service}
              onChange={(event) => update("service", event.target.value)}
              aria-required="true"
              aria-invalid={errors.service ? "true" : undefined}
              aria-describedby={describedBy("cleaning-service", errors.service)}
              className="cl-field"
            >
              <option value="">Select a service</option>
              {cleaningServiceGroups.map((group) => (
                <optgroup key={group.id} label={group.name}>
                  {group.services.map((service) => (
                    <option key={service.value} value={service.value}>
                      {service.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </Field>

          <Field
            id="cleaning-propertyLocation"
            label="Property location"
            required
            error={errors.propertyLocation}
            hint="Area and street in Abuja, e.g. Wuse II, Abuja."
            className="sm:col-span-2"
          >
            <input
              id="cleaning-propertyLocation"
              name="propertyLocation"
              type="text"
              autoComplete="street-address"
              placeholder="e.g. 12 Aminu Kano Crescent, Wuse II, Abuja"
              value={form.propertyLocation}
              onChange={(event) => update("propertyLocation", event.target.value)}
              aria-required="true"
              aria-invalid={errors.propertyLocation ? "true" : undefined}
              aria-describedby={describedBy("cleaning-propertyLocation", errors.propertyLocation, "Area and street in Abuja, e.g. Wuse II, Abuja.")}
              className="cl-field"
            />
          </Field>

          <Field id="cleaning-propertyType" label="Property type" required error={errors.propertyType}>
            <select
              id="cleaning-propertyType"
              name="propertyType"
              value={form.propertyType}
              onChange={(event) => update("propertyType", event.target.value)}
              aria-required="true"
              aria-invalid={errors.propertyType ? "true" : undefined}
              aria-describedby={describedBy("cleaning-propertyType", errors.propertyType)}
              className="cl-field"
            >
              <option value="">Select property type</option>
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </Field>

          <Field id="cleaning-preferredDate" label="Preferred service date" required error={errors.preferredDate}>
            <input
              id="cleaning-preferredDate"
              name="preferredDate"
              type="date"
              min={minDate || undefined}
              value={form.preferredDate}
              onChange={(event) => update("preferredDate", event.target.value)}
              aria-required="true"
              aria-invalid={errors.preferredDate ? "true" : undefined}
              aria-describedby={describedBy("cleaning-preferredDate", errors.preferredDate)}
              className="cl-field"
            />
          </Field>

          <Field id="cleaning-bedrooms" label="Bedrooms" error={errors.bedrooms}>
            <input
              id="cleaning-bedrooms"
              name="bedrooms"
              type="number"
              inputMode="numeric"
              min={0}
              max={50}
              step={1}
              placeholder="e.g. 3"
              value={form.bedrooms}
              onChange={(event) => update("bedrooms", event.target.value)}
              aria-invalid={errors.bedrooms ? "true" : undefined}
              aria-describedby={describedBy("cleaning-bedrooms", errors.bedrooms)}
              className="cl-field"
            />
          </Field>

          <Field id="cleaning-bathrooms" label="Bathrooms" error={errors.bathrooms}>
            <input
              id="cleaning-bathrooms"
              name="bathrooms"
              type="number"
              inputMode="numeric"
              min={0}
              max={50}
              step={1}
              placeholder="e.g. 2"
              value={form.bathrooms}
              onChange={(event) => update("bathrooms", event.target.value)}
              aria-invalid={errors.bathrooms ? "true" : undefined}
              aria-describedby={describedBy("cleaning-bathrooms", errors.bathrooms)}
              className="cl-field"
            />
          </Field>
          <p className="-mt-2 text-xs leading-5 text-cl-muted sm:col-span-2">
            Bedrooms and bathrooms apply to homes and apartments &mdash; leave blank for offices and
            commercial spaces.
          </p>

          <Field
            id="cleaning-instructions"
            label="Additional instructions"
            error={errors.instructions}
            hint="Access notes, areas to focus on, pets at the property, preferred time, etc."
            className="sm:col-span-2"
          >
            <textarea
              id="cleaning-instructions"
              name="instructions"
              rows={4}
              placeholder="Tell us anything that will help us prepare for your visit…"
              value={form.instructions}
              onChange={(event) => update("instructions", event.target.value)}
              aria-invalid={errors.instructions ? "true" : undefined}
              aria-describedby={describedBy(
                "cleaning-instructions",
                errors.instructions,
                "Access notes, areas to focus on, pets at the property, preferred time, etc.",
              )}
              className="cl-field"
            />
          </Field>

          {/* Honeypot field for spam protection — hidden from people, ignored by real users. */}
          <div className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="cleaning-website">Website</label>
            <input
              id="cleaning-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(event) => update("website", event.target.value)}
            />
          </div>
        </div>

        {submitError ? (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-[#f2c4bf] bg-[#fdf1ef] px-4 py-3 text-sm leading-6 text-[#8f1d13]"
          >
            {submitError}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-cl-green px-6 text-[15px] font-semibold text-white shadow-sm shadow-cl-green/25 transition-colors hover:bg-cl-green-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cl-green focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <>
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              Submitting request…
            </>
          ) : (
            <>
              <CalendarCheck className="size-5" aria-hidden="true" />
              Submit Booking Request
              <ArrowRight className="size-4" aria-hidden="true" />
            </>
          )}
        </button>
        <p className="mt-3 text-center text-xs leading-5 text-cl-muted">
          We only use your details to respond to this booking request. No spam, ever.
        </p>
      </form>
    </div>
  );
}
