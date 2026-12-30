import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createCleaningBooking } from "@/lib/services/store";
import { CLEANING_SERVICE_VALUES, PROPERTY_TYPES } from "@/lib/content/cleaning";

export const dynamic = "force-dynamic";

function lagosToday() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function isValidIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const optionalCount = z.preprocess(
  (value) => {
    if (value === "" || value === null || value === undefined) return null;
    return typeof value === "string" ? Number(value) : value;
  },
  z
    .number()
    .int("Enter a whole number.")
    .min(0, "Enter 0 or more.")
    .max(50, "Enter 50 or fewer.")
    .nullable(),
);

const schema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(120, "Full name is too long."),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number.")
    .max(30, "Phone number is too long.")
    .regex(/^[+0-9()\-.\s]+$/, "Enter a valid phone number."),
  email: z.string().trim().email("Enter a valid email address.").max(200, "Email is too long."),
  service: z.enum(CLEANING_SERVICE_VALUES),
  propertyLocation: z
    .string()
    .trim()
    .min(3, "Enter the property location.")
    .max(240, "Location is too long."),
  propertyType: z.enum(PROPERTY_TYPES),
  bedrooms: optionalCount,
  bathrooms: optionalCount,
  preferredDate: z
    .string()
    .trim()
    .refine(isValidIsoDate, "Choose a valid preferred service date.")
    .refine((value) => value >= lagosToday(), "Please choose today or a future date."),
  instructions: z.string().trim().max(3000, "Please keep instructions under 3000 characters.").optional().default(""),
  website: z.string().max(200).optional().default(""),
});

const friendlyByField: Record<string, string> = {
  fullName: "Please enter your full name.",
  phone: "Please enter a valid phone number.",
  email: "Please enter a valid email address.",
  service: "Please choose the service you need.",
  propertyLocation: "Please enter the property location.",
  propertyType: "Please choose your property type.",
  bedrooms: "Please enter a valid number of bedrooms (0–50).",
  bathrooms: "Please enter a valid number of bathrooms (0–50).",
  preferredDate: "Please choose a valid preferred service date.",
  instructions: "Please keep instructions under 3000 characters.",
};

function friendlyMessage(error: z.ZodError) {
  const issue = error.issues[0];
  if (!issue) return "Please check your details and try again.";
  const field = String(issue.path[0] ?? "");
  // Missing fields and invalid enum options produce technical Zod text; use human wording.
  if (
    issue.code === "invalid_type" ||
    issue.code === "invalid_value" ||
    /^Invalid (input|option)/i.test(issue.message)
  ) {
    return friendlyByField[field] ?? "Please check your details and try again.";
  }
  return issue.message;
}

// Best-effort in-memory throttle so the public booking route is not abused.
const WINDOW_MS = 10 * 60_000;
const MAX_ATTEMPTS = 8;
const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimited(key: string) {
  const now = Date.now();
  if (hits.size > 1000) {
    for (const [entryKey, entry] of hits) {
      if (entry.resetAt < now) hits.delete(entryKey);
    }
  }
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many booking attempts. Please wait a few minutes or call +234 810 915 2090." },
      { status: 429 },
    );
  }

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Please check your details and try again." }, { status: 400 });
    }

    // Honeypot: real visitors never fill the hidden "website" field.
    const honeypot = (body as Record<string, unknown>).website;
    if (typeof honeypot === "string" && honeypot.trim().length > 0) {
      return NextResponse.json({ ok: true, reference: `BCB-${Date.now().toString(36).toUpperCase()}` });
    }

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: friendlyMessage(parsed.error) }, { status: 400 });
    }

    const result = await createCleaningBooking(parsed.data);
    return NextResponse.json({ ok: true, reference: result.reference });
  } catch (error) {
    console.error("cleaning-booking error", error);
    return NextResponse.json(
      {
        error:
          "Unable to submit your booking request right now. Please call or WhatsApp +234 810 915 2090 and we'll help you directly.",
      },
      { status: 500 },
    );
  }
}
