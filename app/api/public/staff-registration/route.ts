import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createStaffRegistration } from "@/lib/services/store";
import {
  AVAILABILITY_OPTIONS,
  STAFF_ROLE_OPTIONS,
  TITLE_OPTIONS,
  WORK_ARRANGEMENT_OPTIONS,
  isProfessionalRole,
} from "@/lib/content/staff-registration";

export const dynamic = "force-dynamic";

const schema = z
  .object({
    title: z.enum(TITLE_OPTIONS),
    fullName: z.string().trim().min(2).max(150),
    phone: z.string().trim().min(7).max(40),
    alternatePhone: z.string().trim().max(40).optional().default(""),
    email: z.string().trim().email().max(200),
    address: z.string().trim().max(300).optional().default(""),
    houseAddress: z
      .string()
      .trim()
      .min(5, "Enter your house address.")
      .max(300, "House address must be 300 characters or fewer."),
    bvn: z
      .string()
      .trim()
      .regex(/^\d{11}$/, "Enter a valid 11-digit BVN."),
    nin: z
      .string()
      .trim()
      .regex(/^\d{11}$/, "Enter a valid 11-digit NIN."),
    city: z.string().trim().max(100).optional().default(""),
    stateOfResidence: z.string().trim().max(100).optional().default(""),
    stateOfOrigin: z.string().trim().max(100).optional().default(""),
    staffCategories: z
      .array(z.enum(STAFF_ROLE_OPTIONS))
      .max(STAFF_ROLE_OPTIONS.length)
      .optional()
      .default([]),
    otherStaffCategory: z.string().trim().max(200).optional().default(""),
    workArrangement: z.enum(WORK_ARRANGEMENT_OPTIONS),
    preferredLocation: z.string().trim().max(200).optional().default(""),
    availability: z.enum(AVAILABILITY_OPTIONS),
    expectedSalary: z.number().min(0).max(100_000_000).optional(),
    yearsExperience: z.number().int().min(0).max(80).optional(),
    skills: z.string().trim().max(2000).optional().default(""),
    experienceSummary: z.string().trim().max(6000).optional().default(""),
    qualifications: z.string().trim().max(2000).optional().default(""),
    refereeName: z.string().trim().max(150).optional().default(""),
    refereePhone: z.string().trim().max(40).optional().default(""),
    refereeRelationship: z.string().trim().max(120).optional().default(""),
    photoUrl: z.string().trim().min(1, "Upload a passport photograph.").max(2000),
    resumeUrl: z.string().trim().max(2000).optional().default(""),
    declarationAccepted: z.literal(true),
    website: z.string().max(200).optional().default(""),
  })
  .refine(
    (value) => value.staffCategories.length > 0 || value.otherStaffCategory.length > 0,
    {
      message: "Select at least one staff role or describe the role you are looking for.",
      path: ["staffCategories"],
    },
  )
  .refine(
    (value) =>
      !value.staffCategories.some(isProfessionalRole) || value.resumeUrl.length > 0,
    {
      message: "Upload a resume/CV for professional roles.",
      path: ["resumeUrl"],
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
      const categoriesIssue = issues.some((issue) =>
        issue.path.includes("staffCategories"),
      );
      const declarationIssue = issues.some((issue) =>
        issue.path.includes("declarationAccepted"),
      );
      const photoIssue = issues.some((issue) => issue.path.includes("photoUrl"));
      const resumeIssue = issues.some((issue) => issue.path.includes("resumeUrl"));
      const houseAddressIssue = issues.some((issue) => issue.path.includes("houseAddress"));
      const bvnIssue = issues.some((issue) => issue.path.includes("bvn"));
      const ninIssue = issues.some((issue) => issue.path.includes("nin"));
      let message = "Please check your details and try again.";
      if (categoriesIssue) {
        message = "Please select at least one staff role or describe the role you are looking for.";
      } else if (declarationIssue) {
        message = "Please tick the declaration box before submitting your registration.";
      } else if (photoIssue) {
        message = "Please upload your passport photograph before submitting your registration.";
      } else if (resumeIssue) {
        message = "Please upload your resume/CV for the professional role you selected.";
      } else if (houseAddressIssue) {
        message = "Please enter your house address.";
      } else if (bvnIssue) {
        message = "Enter a valid 11-digit BVN.";
      } else if (ninIssue) {
        message = "Enter a valid 11-digit NIN.";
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
    const result = await createStaffRegistration(registration);
    return NextResponse.json({ ok: true, reference: result.reference }, { status: 201 });
  } catch (error) {
    console.error("staff-registration error", error);
    return NextResponse.json(
      { error: "Unable to submit your registration right now. Please try again." },
      { status: 500 },
    );
  }
}
