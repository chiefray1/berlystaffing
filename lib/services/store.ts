/**
 * Unified server-side data access layer.
 *
 * - When Supabase is configured (service role), all reads/writes go to Postgres.
 * - When it is not configured, the local JSON store keeps local/demo mode working.
 *
 * Rows are returned with both snake_case and camelCase keys so every module
 * (public forms, dashboard tables, portals) can read the fields it expects.
 */
import { appendRecord, makeRef, readCollection, updateRecord, getRecord as localGet } from "./local-store";
import { isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { COLUMNS, camelRow, tableFor, toDbPayload, toSnake } from "./schema";
import { isEmailConfigured, sendEmail, wrapEmailHtml } from "@/lib/integrations/email";
import { CLIENT_SOP_REFERENCE } from "@/lib/content/client-sop";
import { todayIso } from "@/lib/content/client-registration";
import { cleaningServiceLabel } from "@/lib/content/cleaning";
import type { SupabaseClient } from "@supabase/supabase-js";

export type ClientRegistrationInput = {
  title: string;
  fullName: string;
  workAddress: string;
  houseAddress: string;
  nin: string;
  passportUrl: string;
  stateOfOrigin?: string;
  lga?: string;
  phone: string;
  alternatePhone?: string;
  email: string;
  services: string[];
  staffCategories: string[];
  otherStaffCategory?: string;
  houseType?: string;
  numberOfWards?: number;
  householdSize?: number;
  firstChildAge?: string;
  lastChildAge?: string;
  scopeOfJob: string[];
  preferredCommunication: string[];
  churchFellowship?: string;
  declarationName?: string;
  declarationAccepted: boolean;
  sopAgreed: boolean;
};

export type StaffRegistrationInput = {
  title: string;
  fullName: string;
  phone: string;
  alternatePhone?: string;
  email: string;
  address?: string;
  houseAddress?: string;
  bvn?: string;
  nin?: string;
  city?: string;
  stateOfResidence?: string;
  stateOfOrigin?: string;
  staffCategories: string[];
  otherStaffCategory?: string;
  workArrangement?: string;
  preferredLocation?: string;
  availability?: string;
  expectedSalary?: number;
  yearsExperience?: number;
  skills?: string;
  experienceSummary?: string;
  qualifications?: string;
  refereeName?: string;
  refereePhone?: string;
  refereeRelationship?: string;
  photoUrl?: string;
  resumeUrl?: string;
  declarationName?: string;
  declarationAccepted: boolean;
};

export type StaffingRequestInput = {
  fullName: string; email: string; phone: string; location: string;
  staffingArea: string; position: string; timeframe: string; details?: string;
  companyName?: string; quantity?: number; startDate?: string; budgetRange?: string;
  responsibilities?: string; specialRequirements?: string;
};

export type JobApplicationInput = {
  fullName: string; email: string; phone: string; position: string; experience?: string;
  jobPositionId?: string; address?: string; city?: string; state?: string;
  skills?: string; qualifications?: string; expectedSalary?: string; availability?: string;
  cvUrl?: string;
};

export type ContactInput = {
  name: string; email: string; phone?: string; subject?: string; message: string;
};

export type CleaningBookingInput = {
  fullName: string;
  phone: string;
  email: string;
  service: string;
  propertyLocation: string;
  propertyType: string;
  bedrooms?: number | null;
  bathrooms?: number | null;
  preferredDate: string;
  instructions?: string;
};

const DEFAULT_ORG_SLUG = process.env.DEFAULT_ORGANIZATION_SLUG || "beryl";

let orgIdCache: { id: string; at: number } | null = null;

async function getAdmin(): Promise<SupabaseClient | null> {
  if (!isSupabaseAdminConfigured()) return null;
  const { createAdminClient } = await import("@/lib/supabase/admin");
  return createAdminClient();
}

export async function getOrgId(admin: SupabaseClient): Promise<string | null> {
  if (orgIdCache && Date.now() - orgIdCache.at < 5 * 60_000) return orgIdCache.id;
  const { data, error } = await admin.from("organizations").select("id").eq("slug", DEFAULT_ORG_SLUG).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data?.id) return null;
  orgIdCache = { id: data.id, at: Date.now() };
  return data.id;
}

function now() { return new Date().toISOString(); }

const ENUM_STATUS: Record<string, { values: string[]; fallback: string }> = {
  job_applications: {
    values: ["new_application", "initial_screening", "under_review", "shortlisted", "interview_scheduled", "interview_completed", "assessment", "reference_verification", "background_verification", "selected", "offer_sent", "offer_accepted", "onboarding", "hired", "rejected", "withdrawn"],
    fallback: "new_application",
  },
  staffing_requests: {
    values: ["request_received", "requirements_review", "client_consultation", "requirements_approved", "candidate_search", "candidates_shortlisted", "profiles_submitted", "client_interview", "candidate_selected", "placement_confirmed", "staff_onboarding", "deployment", "active_placement", "placement_completed", "cancelled"],
    fallback: "request_received",
  },
  employees: {
    values: ["offer_issued", "offer_accepted", "onboarding", "active", "probation", "confirmed", "on_leave", "suspended", "resigned", "terminated", "retired", "exited", "archived"],
    fallback: "active",
  },
  job_positions: {
    values: ["draft", "published", "paused", "closed", "archived"],
    fallback: "draft",
  },
  tasks: {
    values: ["pending", "in_progress", "completed", "overdue", "cancelled"],
    fallback: "pending",
  },
};

function sanitizeEnums(table: string, payload: Record<string, unknown>) {
  const rule = ENUM_STATUS[table];
  if (!rule || !("status" in payload)) return payload;
  const status = String(payload.status ?? "");
  if (!rule.values.includes(status)) payload.status = rule.fallback;
  return payload;
}

// ---------------------------------------------------------------------------
// Public submissions
// ---------------------------------------------------------------------------
export async function createStaffingRequest(input: StaffingRequestInput) {
  const reference = makeRef("BSR");
  const admin = await getAdmin();
  if (admin) {
    const orgId = await getOrgId(admin);
    const { error } = await admin.from("staffing_requests").insert({
      organization_id: orgId,
      reference,
      full_name: input.fullName,
      company_name: input.companyName || null,
      email: input.email,
      phone: input.phone,
      location: input.location,
      staffing_area: input.staffingArea,
      position_needed: input.position,
      quantity: input.quantity && Number.isFinite(Number(input.quantity)) ? Number(input.quantity) : 1,
      start_date: input.startDate || null,
      timeframe: input.timeframe,
      budget_range: input.budgetRange || null,
      responsibilities: input.responsibilities || input.details || null,
      details: [input.details, input.specialRequirements].filter(Boolean).join("\n\n") || null,
      status: "request_received",
    });
    if (error) throw new Error(error.message);
    await notifyStaff(admin, orgId, {
      title: "New staffing request",
      message: `${input.fullName} requested ${input.position} (${reference}).`,
      type: "staffing_request",
      link: "/dashboard/staffing-requests",
    });
    await notifySubmission({
      staffSubject: `New staffing request ${reference}`,
      staffTitle: "New staffing request",
      staffBody: `<p><strong>${input.fullName}</strong> requested <strong>${input.position}</strong> (${input.staffingArea}) in ${input.location}.</p><p>Reference: ${reference}<br/>Phone: ${input.phone}<br/>Email: ${input.email}</p><p>${input.details || ""}</p>`,
      ackSubject: `We received your staffing request (${reference})`,
      ackTitle: "Your request is with Beryl",
      ackBody: `<p>Dear ${input.fullName},</p><p>Thank you for contacting Beryl Technology Ltd. We have received your staffing request for <strong>${input.position}</strong> and a coordinator will review it shortly.</p><p>Your reference is <strong>${reference}</strong>.</p><p>Warm regards,<br/>Beryl Technology Ltd.</p>`,
      applicantEmail: input.email,
    });
    return { reference, stored: "supabase" as const };
  }

  await appendRecord("staffing_requests", {
    id: crypto.randomUUID(),
    reference,
    kind: "staffing_request",
    status: "request_received",
    ...input,
    details: input.details || "",
    createdAt: now(),
    updatedAt: now(),
  });
  await notifySubmission({
    staffSubject: `New staffing request ${reference}`,
    staffTitle: "New staffing request",
    staffBody: `<p><strong>${input.fullName}</strong> requested <strong>${input.position}</strong> (${input.staffingArea}) in ${input.location}.</p><p>Reference: ${reference}<br/>Phone: ${input.phone}<br/>Email: ${input.email}</p>`,
    ackSubject: `We received your staffing request (${reference})`,
    ackTitle: "Your request is with Beryl",
    ackBody: `<p>Dear ${input.fullName},</p><p>Thank you for contacting Beryl Technology Ltd. We have received your staffing request for <strong>${input.position}</strong> and a coordinator will review it shortly.</p><p>Your reference is <strong>${reference}</strong>.</p><p>Warm regards,<br/>Beryl Technology Ltd.</p>`,
    applicantEmail: input.email,
  });
  return { reference, stored: "local" as const };
}

export async function createClientRegistration(input: ClientRegistrationInput) {
  const reference = makeRef("BCR");
  const declarationDate = todayIso();
  const declarationName =
    input.declarationName?.trim() || `${input.title} ${input.fullName}`.trim();
  const admin = await getAdmin();
  if (admin) {
    const orgId = await getOrgId(admin);
    const { error } = await admin.from("client_registrations").insert({
      organization_id: orgId,
      reference,
      title: input.title,
      full_name: input.fullName,
      work_address: input.workAddress || null,
      house_address: input.houseAddress || null,
      nin: input.nin || null,
      passport_url: input.passportUrl || null,
      state_of_origin: input.stateOfOrigin || null,
      lga: input.lga || null,
      phone: input.phone,
      alternate_phone: input.alternatePhone || null,
      email: input.email,
      services: input.services,
      staff_categories: input.staffCategories,
      other_staff_category: input.otherStaffCategory || null,
      house_type: input.houseType || null,
      number_of_wards: input.numberOfWards ?? null,
      household_size: input.householdSize ?? null,
      first_child_age: input.firstChildAge || null,
      last_child_age: input.lastChildAge || null,
      scope_of_job: input.scopeOfJob,
      preferred_communication: input.preferredCommunication,
      church_fellowship: input.churchFellowship || null,
      declaration_name: declarationName,
      declaration_date: declarationDate,
      declaration_accepted: input.declarationAccepted,
      sop_agreed: input.sopAgreed,
      sop_reference: CLIENT_SOP_REFERENCE,
      status: "submitted",
    });
    if (error) throw new Error(error.message);
    await notifyStaff(admin, orgId, {
      title: "New client registration",
      message: `${input.title} ${input.fullName} submitted the Client Registration Form (${reference}).`,
      type: "client_registration",
      link: "/dashboard/client-registrations",
    });
    await notifyClientRegistration(input, reference);
    return { reference, stored: "supabase" as const };
  }

  await appendRecord("client_registrations", {
    id: crypto.randomUUID(),
    reference,
    kind: "client_registration",
    status: "submitted",
    title: input.title,
    fullName: input.fullName,
    workAddress: input.workAddress || "",
    houseAddress: input.houseAddress || "",
    nin: input.nin || "",
    passportUrl: input.passportUrl || "",
    stateOfOrigin: input.stateOfOrigin || "",
    lga: input.lga || "",
    phone: input.phone,
    alternatePhone: input.alternatePhone || "",
    email: input.email,
    services: input.services,
    staffCategories: input.staffCategories,
    otherStaffCategory: input.otherStaffCategory || "",
    houseType: input.houseType || "",
    numberOfWards: input.numberOfWards ?? null,
    householdSize: input.householdSize ?? null,
    firstChildAge: input.firstChildAge || "",
    lastChildAge: input.lastChildAge || "",
    scopeOfJob: input.scopeOfJob,
    preferredCommunication: input.preferredCommunication,
    churchFellowship: input.churchFellowship || "",
    declarationName,
    declarationDate,
    declarationAccepted: input.declarationAccepted,
    sopAgreed: input.sopAgreed,
    sopReference: CLIENT_SOP_REFERENCE,
    createdAt: now(),
    updatedAt: now(),
  });
  await notifyClientRegistration(input, reference);
  return { reference, stored: "local" as const };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (ch) => {
    const map: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return map[ch] ?? ch;
  });
}

async function notifyClientRegistration(input: ClientRegistrationInput, reference: string) {
  const esc = escapeHtml;
  const declarationName =
    input.declarationName?.trim() || `${input.title} ${input.fullName}`.trim();
  const services = input.services.map(esc).join(", ");
  const categories = [...input.staffCategories, input.otherStaffCategory || ""]
    .map((item) => item.trim())
    .filter(Boolean)
    .map(esc)
    .join(", ");
  const scope = input.scopeOfJob
    .map((item, index) => `${index + 1}. ${esc(item)}`)
    .join("<br/>");
  await notifySubmission({
    staffSubject: `New client registration ${reference}`,
    staffTitle: "New client registration",
    staffBody: `<p><strong>${esc(input.title)} ${esc(input.fullName)}</strong> submitted the Client Registration Form.</p><p>Reference: ${reference}<br/>Phone: ${esc(input.phone)}${input.alternatePhone ? ` / ${esc(input.alternatePhone)}` : ""}<br/>Email: ${esc(input.email)}<br/>NIN: ${esc(input.nin || "—")}<br/>Passport photograph: ${input.passportUrl ? `<a href="${esc(input.passportUrl)}">View passport</a>` : "—"}</p><p><strong>Service(s):</strong> ${services}<br/><strong>Staff required:</strong> ${categories || "—"}<br/><strong>Preferred communication:</strong> ${input.preferredCommunication.map(esc).join(", ")}</p>${scope ? `<p><strong>Scope of job:</strong><br/>${scope}</p>` : ""}<p>Declaration signed as ${esc(declarationName)}; SOP acknowledged (${CLIENT_SOP_REFERENCE}).</p>`,
    ackSubject: `We received your client registration (${reference})`,
    ackTitle: "Your client registration is with Beryl",
    ackBody: `<p>Dear ${esc(input.title)} ${esc(input.fullName)},</p><p>Thank you for registering with Beryl Technology Ltd. We have received your Client Registration Form, including your signed declaration and your acknowledgement of the Client Standard Operating Procedure (${CLIENT_SOP_REFERENCE}).</p><p>Your reference is <strong>${reference}</strong>. A coordinator will review your requirements and contact you using the details you provided.</p><p>Warm regards,<br/>Beryl Technology Ltd.</p>`,
    applicantEmail: input.email,
  });
}

export async function createStaffRegistration(input: StaffRegistrationInput) {
  const reference = makeRef("BST");
  const declarationDate = todayIso();
  const declarationName =
    input.declarationName?.trim() || `${input.title} ${input.fullName}`.trim();
  const admin = await getAdmin();
  if (admin) {
    const orgId = await getOrgId(admin);
    const { error } = await admin.from("staff_registrations").insert({
      organization_id: orgId,
      reference,
      title: input.title,
      full_name: input.fullName,
      phone: input.phone,
      alternate_phone: input.alternatePhone || null,
      email: input.email,
      address: input.address || input.houseAddress || null,
      house_address: input.houseAddress || null,
      bvn: input.bvn || null,
      nin: input.nin || null,
      city: input.city || null,
      state_of_residence: input.stateOfResidence || null,
      state_of_origin: input.stateOfOrigin || null,
      staff_categories: input.staffCategories,
      other_staff_category: input.otherStaffCategory || null,
      work_arrangement: input.workArrangement || null,
      preferred_location: input.preferredLocation || null,
      availability: input.availability || null,
      expected_salary: input.expectedSalary ?? null,
      years_experience: input.yearsExperience ?? null,
      skills: input.skills || null,
      experience_summary: input.experienceSummary || null,
      qualifications: input.qualifications || null,
      referee_name: input.refereeName || null,
      referee_phone: input.refereePhone || null,
      referee_relationship: input.refereeRelationship || null,
      photo_url: input.photoUrl || null,
      resume_url: input.resumeUrl || null,
      declaration_name: declarationName,
      declaration_date: declarationDate,
      declaration_accepted: input.declarationAccepted,
      status: "submitted",
    });
    if (error) throw new Error(error.message);
    await notifyStaff(admin, orgId, {
      title: "New staff registration",
      message: `${input.title} ${input.fullName} registered as staff (${reference}).`,
      type: "staff_registration",
      link: "/dashboard/staff-registrations",
    });
    await notifyStaffRegistration(input, reference);
    return { reference, stored: "supabase" as const };
  }

  await appendRecord("staff_registrations", {
    id: crypto.randomUUID(),
    reference,
    kind: "staff_registration",
    status: "submitted",
    title: input.title,
    fullName: input.fullName,
    phone: input.phone,
    alternatePhone: input.alternatePhone || "",
    email: input.email,
    address: input.address || input.houseAddress || "",
    houseAddress: input.houseAddress || "",
    bvn: input.bvn || "",
    nin: input.nin || "",
    city: input.city || "",
    stateOfResidence: input.stateOfResidence || "",
    stateOfOrigin: input.stateOfOrigin || "",
    staffCategories: input.staffCategories,
    otherStaffCategory: input.otherStaffCategory || "",
    workArrangement: input.workArrangement || "",
    preferredLocation: input.preferredLocation || "",
    availability: input.availability || "",
    expectedSalary: input.expectedSalary ?? null,
    yearsExperience: input.yearsExperience ?? null,
    skills: input.skills || "",
    experienceSummary: input.experienceSummary || "",
    qualifications: input.qualifications || "",
    refereeName: input.refereeName || "",
    refereePhone: input.refereePhone || "",
    refereeRelationship: input.refereeRelationship || "",
    photoUrl: input.photoUrl || "",
    resumeUrl: input.resumeUrl || "",
    declarationName,
    declarationDate,
    declarationAccepted: input.declarationAccepted,
    createdAt: now(),
    updatedAt: now(),
  });
  await notifyStaffRegistration(input, reference);
  return { reference, stored: "local" as const };
}

async function notifyStaffRegistration(input: StaffRegistrationInput, reference: string) {
  const esc = escapeHtml;
  const declarationName =
    input.declarationName?.trim() || `${input.title} ${input.fullName}`.trim();
  const roles = [...input.staffCategories, input.otherStaffCategory || ""]
    .map((item) => item.trim())
    .filter(Boolean)
    .map(esc)
    .join(", ");
  await notifySubmission({
    staffSubject: `New staff registration ${reference}`,
    staffTitle: "New staff registration",
    staffBody: `<p><strong>${esc(input.title)} ${esc(input.fullName)}</strong> submitted the Staff Registration Form.</p><p>Reference: ${reference}<br/>Phone: ${esc(input.phone)}${input.alternatePhone ? ` / ${esc(input.alternatePhone)}` : ""}<br/>Email: ${esc(input.email)}<br/>House address: ${esc(input.houseAddress || input.address || "—")}<br/>BVN: ${esc(input.bvn || "—")}<br/>NIN: ${esc(input.nin || "—")}</p><p><strong>Roles:</strong> ${roles || "—"}<br/><strong>Work arrangement:</strong> ${esc(input.workArrangement || "—")}<br/><strong>Availability:</strong> ${esc(input.availability || "—")}<br/><strong>Location:</strong> ${esc([input.city, input.stateOfResidence].filter(Boolean).join(", ") || "—")}<br/><strong>Passport photograph:</strong> ${input.photoUrl ? `<a href="${esc(input.photoUrl)}">View photo</a>` : "—"}<br/><strong>Resume/CV:</strong> ${input.resumeUrl ? `<a href="${esc(input.resumeUrl)}">View resume</a>` : "—"}</p><p>Declaration signed as ${esc(declarationName)}.</p>`,
    ackSubject: `We received your staff registration (${reference})`,
    ackTitle: "Your staff registration is with Beryl",
    ackBody: `<p>Dear ${esc(input.title)} ${esc(input.fullName)},</p><p>Thank you for registering with Beryl Technology Ltd. We have received your Staff Registration Form, including your signed declaration.</p><p>Your reference is <strong>${reference}</strong>. A recruiter will review your details and contact you using the information you provided when a suitable opportunity comes up.</p><p>Warm regards,<br/>Beryl Technology Ltd.</p>`,
    applicantEmail: input.email,
  });
}

/**
 * Add a staff registration to the candidate database (or link it to an
 * existing candidate with the same email). Returns null when the registration
 * does not exist.
 */
export async function convertStaffRegistrationToCandidate(id: string) {
  const admin = await getAdmin();
  if (admin) {
    const orgId = await getOrgId(admin);
    const { data: reg, error } = await admin
      .from("staff_registrations")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!reg) return null;
    if (reg.candidate_id) {
      return { candidateId: String(reg.candidate_id), created: false, linkedExisting: true };
    }

    let candidateId: string | null = null;
    let existed = false;
    const email = String(reg.email || "").trim();
    if (email) {
      const { data: existing } = await admin
        .from("candidates")
        .select("id")
        .eq("organization_id", orgId)
        .ilike("email", email)
        .limit(1)
        .maybeSingle();
      if (existing?.id) {
        candidateId = existing.id;
        existed = true;
      }
    }

    if (!candidateId) {
      const categories = Array.isArray(reg.staff_categories)
        ? (reg.staff_categories as unknown[]).map(String)
        : [];
      const roles = [...categories, reg.other_staff_category || ""].filter(Boolean).join(", ");
      const skills = String(reg.skills || "")
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const { data: candidate, error: cErr } = await admin
        .from("candidates")
        .insert({
          organization_id: orgId,
          full_name: reg.full_name,
          email: reg.email,
          phone: reg.phone,
          city: reg.city || null,
          state: reg.state_of_residence || reg.state_of_origin || null,
          location:
            [reg.city, reg.state_of_residence].filter(Boolean).join(", ") || null,
          preferred_roles: roles || null,
          skills: skills.length ? skills : null,
          qualifications: reg.qualifications || null,
          experience_summary: reg.experience_summary || null,
          preferred_location: reg.preferred_location || null,
          expected_salary: reg.expected_salary ?? null,
          availability: reg.availability || reg.work_arrangement || null,
          source: "staff_registration",
          status: "active",
        })
        .select("id")
        .maybeSingle();
      if (cErr) throw new Error(cErr.message);
      if (!candidate?.id) throw new Error("Could not create the candidate record.");
      candidateId = candidate.id as string;
    }

    const currentStatus = String(reg.status || "submitted");
    const nextStatus = ["submitted", "under_review", "contacted", "screening"].includes(currentStatus)
      ? "shortlisted"
      : currentStatus;
    const { error: uErr } = await admin
      .from("staff_registrations")
      .update({ candidate_id: candidateId, status: nextStatus })
      .eq("id", id);
    if (uErr) throw new Error(uErr.message);
    return { candidateId, created: !existed, linkedExisting: existed };
  }

  // Local JSON fallback
  const local = await localGet("staff_registrations", id);
  if (!local) return null;
  if (local.candidateId) {
    return { candidateId: String(local.candidateId), created: false, linkedExisting: true };
  }
  const candidates = await readCollection("candidates");
  const email = String(local.email || "").toLowerCase();
  const existing = candidates.find(
    (c) => String(c.email || "").toLowerCase() === email && email.length > 0,
  );
  let candidateId: string;
  let linkedExisting = false;
  if (existing?.id) {
    candidateId = String(existing.id);
    linkedExisting = true;
  } else {
    candidateId = crypto.randomUUID();
    const categories = Array.isArray(local.staffCategories)
      ? (local.staffCategories as unknown[]).map(String)
      : [];
    const roles = [...categories, String(local.otherStaffCategory || "")].filter(Boolean).join(", ");
    const skills = String(local.skills || "")
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    await appendRecord("candidates", {
      id: candidateId,
      fullName: local.fullName,
      email: local.email,
      phone: local.phone,
      city: local.city || "",
      state: local.stateOfResidence || local.stateOfOrigin || "",
      location: [local.city, local.stateOfResidence].filter(Boolean).join(", "),
      preferredRoles: roles,
      skills,
      qualifications: local.qualifications || "",
      experienceSummary: local.experienceSummary || "",
      preferredLocation: local.preferredLocation || "",
      expectedSalary: local.expectedSalary ?? null,
      availability: local.availability || local.workArrangement || "",
      source: "staff_registration",
      status: "active",
      createdAt: now(),
      updatedAt: now(),
    });
  }
  const currentStatus = String(local.status || "submitted");
  const nextStatus = ["submitted", "under_review", "contacted", "screening"].includes(currentStatus)
    ? "shortlisted"
    : currentStatus;
  await updateRecord("staff_registrations", id, { candidateId, status: nextStatus });
  return { candidateId, created: !linkedExisting, linkedExisting };
}

export async function createJobApplication(input: JobApplicationInput) {
  const reference = makeRef("BJA");
  const admin = await getAdmin();
  if (admin) {
    const orgId = await getOrgId(admin);

    // Create/link a candidate record so the ATS has one profile per applicant.
    let candidateId: string | null = null;
    const { data: existing } = await admin
      .from("candidates")
      .select("id")
      .eq("organization_id", orgId)
      .eq("email", input.email)
      .maybeSingle();

    if (existing?.id) {
      candidateId = existing.id;
    } else {
      const { data: candidate } = await admin.from("candidates").insert({
        organization_id: orgId,
        full_name: input.fullName,
        email: input.email,
        phone: input.phone,
        location: input.city || input.state || null,
        preferred_roles: input.position,
        skills: input.skills ? input.skills.split(",").map((s) => s.trim()).filter(Boolean) : null,
        qualifications: input.qualifications || null,
        experience_summary: input.experience || null,
        expected_salary: input.expectedSalary ? Number(String(input.expectedSalary).replace(/[^0-9.]/g, "")) || null : null,
        availability: input.availability || null,
        cv_url: input.cvUrl || null,
        source: "website",
        status: "active",
      }).select("id").maybeSingle();
      candidateId = candidate?.id ?? null;
    }

    const { error } = await admin.from("job_applications").insert({
      organization_id: orgId,
      reference,
      job_position_id: input.jobPositionId || null,
      candidate_id: candidateId,
      full_name: input.fullName,
      email: input.email,
      phone: input.phone,
      address: input.address || null,
      city: input.city || null,
      state: input.state || null,
      position: input.position,
      experience_summary: input.experience || null,
      skills: input.skills || null,
      qualifications: input.qualifications || null,
      expected_salary: input.expectedSalary || null,
      availability: input.availability || null,
      cv_url: input.cvUrl || null,
      status: "new_application",
      source: "website",
    });
    if (error) throw new Error(error.message);

    await notifyStaff(admin, orgId, {
      title: "New job application",
      message: `${input.fullName} applied for ${input.position} (${reference}).`,
      type: "job_application",
      link: "/dashboard/recruitment",
    });
    await notifySubmission({
      staffSubject: `New job application ${reference}`,
      staffTitle: "New job application",
      staffBody: `<p><strong>${input.fullName}</strong> applied for <strong>${input.position}</strong>.</p><p>Reference: ${reference}<br/>Phone: ${input.phone}<br/>Email: ${input.email}</p><p>${input.experience || ""}</p>`,
      ackSubject: `We received your application (${reference})`,
      ackTitle: "Application received",
      ackBody: `<p>Dear ${input.fullName},</p><p>Thank you for applying to Beryl Technology Ltd. for the <strong>${input.position}</strong> role. Your application is under review and we will contact you if your experience matches.</p><p>Your reference is <strong>${reference}</strong>.</p><p>Warm regards,<br/>Beryl Technology Ltd.</p>`,
      applicantEmail: input.email,
    });
    return { reference, stored: "supabase" as const };
  }

  await appendRecord("job_applications", {
    id: crypto.randomUUID(),
    reference,
    kind: "job_application",
    status: "new_application",
    ...input,
    experience: input.experience || "",
    createdAt: now(),
    updatedAt: now(),
  });
  await notifySubmission({
    staffSubject: `New job application ${reference}`,
    staffTitle: "New job application",
    staffBody: `<p><strong>${input.fullName}</strong> applied for <strong>${input.position}</strong>.</p><p>Reference: ${reference}<br/>Phone: ${input.phone}<br/>Email: ${input.email}</p>`,
    ackSubject: `We received your application (${reference})`,
    ackTitle: "Application received",
    ackBody: `<p>Dear ${input.fullName},</p><p>Thank you for applying to Beryl Technology Ltd. for the <strong>${input.position}</strong> role.</p><p>Your reference is <strong>${reference}</strong>.</p><p>Warm regards,<br/>Beryl Technology Ltd.</p>`,
    applicantEmail: input.email,
  });
  return { reference, stored: "local" as const };
}

export async function createContactEnquiry(input: ContactInput) {
  const reference = makeRef("BEN");
  const admin = await getAdmin();
  if (admin) {
    const orgId = await getOrgId(admin);
    const { error } = await admin.from("contact_enquiries").insert({
      organization_id: orgId,
      reference,
      name: input.name,
      email: input.email,
      phone: input.phone || null,
      subject: input.subject || null,
      message: input.message,
      status: "new",
    });
    if (error) throw new Error(error.message);
    await notifyStaff(admin, orgId, {
      title: "New contact enquiry",
      message: `${input.name}: ${input.subject || "Website enquiry"} (${reference}).`,
      type: "contact_enquiry",
      link: "/dashboard/contact-enquiries",
    });
    await notifySubmission({
      staffSubject: `New contact enquiry ${reference}`,
      staffTitle: "New contact enquiry",
      staffBody: `<p><strong>${input.name}</strong> sent a message.</p><p>Reference: ${reference}<br/>Phone: ${input.phone || "—"}<br/>Email: ${input.email}</p><p><strong>${input.subject || "Website enquiry"}</strong></p><p>${input.message}</p>`,
      ackSubject: `We received your message (${reference})`,
      ackTitle: "Thank you for contacting Beryl",
      ackBody: `<p>Dear ${input.name},</p><p>Thank you for contacting Beryl Technology Ltd. We have received your message and will reply within one business day.</p><p>Your reference is <strong>${reference}</strong>.</p><p>Warm regards,<br/>Beryl Technology Ltd.</p>`,
      applicantEmail: input.email,
    });
    return { reference, stored: "supabase" as const };
  }

  await appendRecord("contact_enquiries", {
    id: crypto.randomUUID(),
    reference,
    kind: "contact_enquiry",
    status: "new",
    ...input,
    phone: input.phone || "",
    subject: input.subject || "",
    createdAt: now(),
    updatedAt: now(),
  });
  await notifySubmission({
    staffSubject: `New contact enquiry ${reference}`,
    staffTitle: "New contact enquiry",
    staffBody: `<p><strong>${input.name}</strong> sent a message.</p><p>Reference: ${reference}<br/>Phone: ${input.phone || "—"}<br/>Email: ${input.email}</p><p>${input.message}</p>`,
    ackSubject: `We received your message (${reference})`,
    ackTitle: "Thank you for contacting Beryl",
    ackBody: `<p>Dear ${input.name},</p><p>Thank you for contacting Beryl Technology Ltd. We have received your message and will reply within one business day.</p><p>Your reference is <strong>${reference}</strong>.</p><p>Warm regards,<br/>Beryl Technology Ltd.</p>`,
    applicantEmail: input.email,
  });
  return { reference, stored: "local" as const };
}

export async function createCleaningBooking(input: CleaningBookingInput) {
  const reference = makeRef("BCB");
  const serviceLabel = cleaningServiceLabel(input.service);
  const mail = {
    staffSubject: `New cleaning booking ${reference}`,
    staffTitle: "New cleaning booking request",
    staffBody: `<p><strong>${input.fullName}</strong> requested <strong>${serviceLabel}</strong> in ${input.propertyLocation} (${input.propertyType}).</p><p>Reference: ${reference}<br/>Phone: ${input.phone}<br/>Email: ${input.email}<br/>Preferred date: ${input.preferredDate}<br/>Bedrooms: ${input.bedrooms ?? "—"}<br/>Bathrooms: ${input.bathrooms ?? "—"}</p><p>${input.instructions || ""}</p>`,
    ackSubject: `We received your cleaning booking (${reference})`,
    ackTitle: "Your cleaning booking request is in",
    ackBody: `<p>Dear ${input.fullName},</p><p>Thank you for choosing Beryl Cleaning &amp; Fumigation. We have received your request for <strong>${serviceLabel}</strong> at your ${input.propertyType.toLowerCase()} in ${input.propertyLocation}, preferred for ${input.preferredDate}.</p><p>Our team will call or WhatsApp you to confirm the scope, price and time.</p><p>Your reference is <strong>${reference}</strong>.</p><p>Warm regards,<br/>Beryl Cleaning &amp; Fumigation<br/>+234 810 915 2090</p>`,
    applicantEmail: input.email,
  };

  const admin = await getAdmin();
  if (admin) {
    const orgId = await getOrgId(admin);
    const { error } = await admin.from("cleaning_bookings").insert({
      organization_id: orgId,
      reference,
      full_name: input.fullName,
      phone: input.phone,
      email: input.email,
      service: input.service,
      property_location: input.propertyLocation,
      property_type: input.propertyType,
      bedrooms: input.bedrooms ?? null,
      bathrooms: input.bathrooms ?? null,
      preferred_date: input.preferredDate || null,
      instructions: input.instructions || null,
      status: "new",
    });
    if (error) throw new Error(error.message);
    await notifyStaff(admin, orgId, {
      title: "New cleaning booking request",
      message: `${input.fullName} requested ${serviceLabel} in ${input.propertyLocation} (${reference}).`,
      type: "cleaning_booking",
      link: "/dashboard/cleaning-bookings",
    });
    await notifySubmission(mail);
    return { reference, stored: "supabase" as const };
  }

  await appendRecord("cleaning_bookings", {
    id: crypto.randomUUID(),
    reference,
    kind: "cleaning_booking",
    status: "new",
    ...input,
    bedrooms: input.bedrooms ?? null,
    bathrooms: input.bathrooms ?? null,
    preferredDate: input.preferredDate || "",
    instructions: input.instructions || "",
    createdAt: now(),
    updatedAt: now(),
  });
  await notifySubmission(mail);
  return { reference, stored: "local" as const };
}

async function notifyStaff(
  admin: SupabaseClient,
  orgId: string | null,
  n: { title: string; message: string; type: string; link: string },
) {
  try {
    await admin.from("notifications").insert({
      organization_id: orgId,
      title: n.title,
      message: n.message,
      type: n.type,
      link: n.link,
      status: "unread",
    });
  } catch {
    // notifications are non-critical
  }
}

type MailInput = { to?: string | null; subject: string; title: string; body: string };

async function sendBestEffort(mail: MailInput) {
  if (!mail.to || !isEmailConfigured()) return;
  try {
    await sendEmail({
      to: mail.to,
      subject: mail.subject,
      html: wrapEmailHtml(mail.title, mail.body),
    });
  } catch {
    // email is best-effort and must never break a submission
  }
}

function staffInbox() {
  return process.env.NOTIFICATION_EMAIL_TO || process.env.EMAIL_REPLY_TO || null;
}

async function notifySubmission(mail: {
  staffSubject: string;
  staffTitle: string;
  staffBody: string;
  ackSubject: string;
  ackTitle: string;
  ackBody: string;
  applicantEmail: string;
}) {
  await sendBestEffort({
    to: staffInbox(),
    subject: mail.staffSubject,
    title: mail.staffTitle,
    body: mail.staffBody,
  });
  await sendBestEffort({
    to: mail.applicantEmail,
    subject: mail.ackSubject,
    title: mail.ackTitle,
    body: mail.ackBody,
  });
}

// ---------------------------------------------------------------------------
// Generic dashboard CRUD
// ---------------------------------------------------------------------------
export async function listRecords(collection: string): Promise<Record<string, unknown>[]> {
  const admin = await getAdmin();
  const table = tableFor(collection);
  if (admin) {
    const orgId = await getOrgId(admin);
    let query = admin.from(table).select("*");
    if (orgId && COLUMNS[table]?.includes("organization_id")) query = query.eq("organization_id", orgId);
    const orderColumn = COLUMNS[table]?.includes("created_at") ? "created_at" : undefined;
    if (orderColumn) query = query.order(orderColumn, { ascending: false });
    const { data, error } = await query.limit(1000);
    if (error) throw new Error(`${table}: ${error.message}`);
    return (data ?? []).map((r) => camelRow(r as Record<string, unknown>));
  }
  return readCollection(collection);
}

export async function saveRecord(collection: string, record: Record<string, unknown>) {
  const admin = await getAdmin();
  const table = tableFor(collection);
  if (admin) {
    const orgId = await getOrgId(admin);
    const payload = sanitizeEnums(table, toDbPayload(table, record, { includeId: true }));
    if (orgId && COLUMNS[table]?.includes("organization_id") && !payload.organization_id) {
      payload.organization_id = orgId;
    }
    if (!payload.id) payload.id = crypto.randomUUID();
    const { data, error } = await admin.from(table).insert(payload).select("*").single();
    if (error) throw new Error(error.message);
    return camelRow(data as Record<string, unknown>);
  }
  return appendRecord(collection, record);
}

export async function patchRecord(collection: string, id: string, patch: Record<string, unknown>) {
  const admin = await getAdmin();
  const table = tableFor(collection);
  if (admin) {
    const payload = sanitizeEnums(table, toDbPayload(table, patch));
    if (Object.keys(payload).length === 0) {
      const { data } = await admin.from(table).select("*").eq("id", id).maybeSingle();
      return data ? camelRow(data as Record<string, unknown>) : null;
    }
    const { data, error } = await admin.from(table).update(payload).eq("id", id).select("*").maybeSingle();
    if (error) throw new Error(error.message);
    if (data && table === "job_applications" && typeof payload.status === "string") {
      await recordStatusHistory(admin, table, data as Record<string, unknown>, payload.status, patch);
    }
    if (data && table === "staffing_requests" && typeof payload.status === "string") {
      await recordStatusHistory(admin, table, data as Record<string, unknown>, payload.status, patch);
    }
    return data ? camelRow(data as Record<string, unknown>) : null;
  }
  return updateRecord(collection, id, patch);
}

async function recordStatusHistory(
  admin: SupabaseClient,
  table: string,
  row: Record<string, unknown>,
  toStatus: string,
  patch: Record<string, unknown>,
) {
  try {
    const orgId = row.organization_id as string;
    if (table === "job_applications") {
      const { data: prev } = await admin
        .from("application_status_history")
        .select("to_status")
        .eq("application_id", row.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      await admin.from("application_status_history").insert({
        organization_id: orgId,
        application_id: row.id,
        from_status: prev?.to_status ?? null,
        to_status: toStatus,
        note: typeof patch.notes === "string" ? patch.notes : null,
      });
    } else if (table === "staffing_requests") {
      const { data: prev } = await admin
        .from("staffing_request_status_history")
        .select("to_status")
        .eq("staffing_request_id", row.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      await admin.from("staffing_request_status_history").insert({
        organization_id: orgId,
        staffing_request_id: row.id,
        from_status: prev?.to_status ?? null,
        to_status: toStatus,
        note: typeof patch.notes === "string" ? patch.notes : null,
      });
    }
  } catch {
    // history is best-effort
  }
}

export async function findRecord(collection: string, id: string) {
  const admin = await getAdmin();
  const table = tableFor(collection);
  if (admin) {
    const { data, error } = await admin.from(table).select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? camelRow(data as Record<string, unknown>) : null;
  }
  return localGet(collection, id);
}

export async function removeRecord(collection: string, id: string) {
  const admin = await getAdmin();
  const table = tableFor(collection);
  if (admin) {
    const { error } = await admin.from(table).delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }
  const { deleteRecord } = await import("./local-store");
  return deleteRecord(collection, id);
}

// ---------------------------------------------------------------------------
// Settings (organization_settings key/value)
// ---------------------------------------------------------------------------
export async function getSettings(): Promise<Record<string, string>> {
  const admin = await getAdmin();
  if (admin) {
    const orgId = await getOrgId(admin);
    const { data, error } = await admin.from("organization_settings").select("key,value").eq("organization_id", orgId);
    if (error) throw new Error(error.message);
    const out: Record<string, string> = {};
    for (const row of data ?? []) {
      const value = row.value as unknown;
      if (value && typeof value === "object") {
        for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
          out[k] = typeof v === "string" ? v : JSON.stringify(v);
        }
      } else if (typeof value === "string") {
        out[row.key as string] = value;
      }
    }
    return out;
  }
  const { readSettings } = await import("./settings-local");
  return readSettings();
}

export async function saveSettings(settings: Record<string, string>): Promise<void> {
  const admin = await getAdmin();
  if (admin) {
    const orgId = await getOrgId(admin);
    const { error } = await admin.from("organization_settings").upsert(
      { organization_id: orgId, key: "app", value: settings },
      { onConflict: "organization_id,key" },
    );
    if (error) throw new Error(error.message);
    return;
  }
  const { writeSettings } = await import("./settings-local");
  await writeSettings(settings);
}

export function camelToSnake(key: string) {
  return toSnake(key);
}

export { makeRef };
