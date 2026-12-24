import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClientRegistration } from "@/lib/services/store";
import {
  COMMUNICATION_OPTIONS,
  SCOPE_LABELS,
  SERVICE_OPTIONS,
  STAFF_CATEGORY_OPTIONS,
  TITLE_OPTIONS,
} from "@/lib/content/client-registration";

export const dynamic = "force-dynamic";

const schema = z
  .object({
    title: z.enum(TITLE_OPTIONS),
    fullName: z.string().trim().min(2).max(150),
    workAddress: z.string().trim().min(2).max(300),
    houseAddress: z.string().trim().min(2).max(300),
    nin: z.string().trim().regex(/^\d{11}$/),
    passportUrl: z.string().trim().min(1).max(2000),
    stateOfOrigin: z.string().trim().max(100).optional().default(""),
    lga: z.string().trim().max(100).optional().default(""),
    phone: z.string().trim().min(7).max(40),
    alternatePhone: z.string().trim().max(40).optional().default(""),
    email: z.string().trim().email().max(200),
    services: z.array(z.enum(SERVICE_OPTIONS)).min(1).max(SERVICE_OPTIONS.length),
    staffCategories: z
      .array(z.enum(STAFF_CATEGORY_OPTIONS))
      .max(STAFF_CATEGORY_OPTIONS.length)
      .optional()
      .default([]),
    otherStaffCategory: z.string().trim().max(200).optional().default(""),
    houseType: z.string().trim().max(120).optional().default(""),
    numberOfWards: z.number().int().min(0).max(50).optional(),
    householdSize: z.number().int().min(0).max(500).optional(),
    firstChildAge: z.string().trim().max(40).optional().default(""),
    lastChildAge: z.string().trim().max(40).optional().default(""),
    scopeOfJob: z
      .array(z.string().trim().max(300))
      .max(SCOPE_LABELS.length)
      .optional()
      .default([]),
    preferredCommunication: z
      .array(z.enum(COMMUNICATION_OPTIONS))
      .min(1)
      .max(COMMUNICATION_OPTIONS.length),
    churchFellowship: z.enum(["Yes", "No", ""]).optional().default(""),
    declarationAccepted: z.literal(true),
    declarationName: z.string().trim().max(150).optional().default(""),
    sopAgreed: z.literal(true),
    website: z.string().max(200).optional().default(""),
  })
  .refine(
    (value) => value.staffCategories.length > 0 || value.otherStaffCategory.length > 0,
    {
      message: "Select at least one staff category or describe the staff required.",
      path: ["staffCategories"],
    },
  );

// Small best-effort throttle so the public registration route is not abused.
const hits = new Map<string, { count: number; resetAt: number }>();
function rateLimited(key: string) {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + 10 * 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 12;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please wait a few minutes and try again." },
      { status: 429 },
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      const issues = parsed.error.issues;
      const hasIssue = (field: string) =>
        issues.some((issue) => issue.path.includes(field));
      const categoriesIssue = hasIssue("staffCategories");
      const declarationIssue = hasIssue("declarationAccepted");
      const sopIssue = hasIssue("sopAgreed");
      const passportIssue = hasIssue("passportUrl");
      const ninIssue = hasIssue("nin");
      const addressIssue = hasIssue("workAddress") || hasIssue("houseAddress");
      let message = "Please check your details and try again.";
      if (categoriesIssue) {
        message = "Please select at least one staff category or describe the staff you require.";
      } else if (declarationIssue && sopIssue) {
        message = "Please tick the SOP acknowledgement and declaration boxes before submitting.";
      } else if (declarationIssue) {
        message = "Please tick the declaration box before submitting your registration.";
      } else if (sopIssue) {
        message = "Please read and agree to the Client SOP before submitting your registration.";
      } else if (passportIssue) {
        message = "Please upload your passport photograph before submitting your registration.";
      } else if (ninIssue) {
        message = "Please enter a valid 11-digit National Identification Number (NIN).";
      } else if (addressIssue) {
        message = "Please provide your office/work address and house address.";
      }
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const data = parsed.data;
    if (data.website.trim()) {
      // Honeypot filled: silently accept without storing anything.
      return NextResponse.json({ ok: true, reference: "" });
    }

    const { website: _website, ...registration } = data;
    void _website;
    const result = await createClientRegistration({
      ...registration,
      scopeOfJob: registration.scopeOfJob.map((item) => item.trim()).filter(Boolean),
    });
    return NextResponse.json({ ok: true, reference: result.reference }, { status: 201 });
  } catch (error) {
    console.error("client-registration error", error);
    return NextResponse.json(
      { error: "Unable to submit your registration right now. Please try again." },
      { status: 500 },
    );
  }
}
