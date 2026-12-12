/**
 * Unified data access layer.
 * - Uses Supabase when configured (server-side).
 * - Falls back to local JSON file store for development/preview when Supabase is not configured.
 * This keeps the app functional end-to-end while remaining production-ready once env vars are set.
 */
import { appendRecord, makeRef, readCollection, updateRecord, getRecord } from "./local-store";
import { isSupabaseAdminConfigured } from "@/lib/supabase/admin";

export type StaffingRequestInput = {
  fullName: string; email: string; phone: string; location: string;
  staffingArea: string; position: string; timeframe: string; details?: string;
};

export type JobApplicationInput = {
  fullName: string; email: string; phone: string; position: string; experience?: string;
  jobPositionId?: string; address?: string; city?: string; state?: string;
  skills?: string; qualifications?: string; expectedSalary?: string; availability?: string;
};

export type ContactInput = {
  name: string; email: string; phone?: string; subject?: string; message: string;
};

function now() { return new Date().toISOString(); }

async function getAdmin() {
  if (!isSupabaseAdminConfigured()) return null;
  const { createAdminClient } = await import("@/lib/supabase/admin");
  return createAdminClient();
}

const DEFAULT_ORG_SLUG = "beryl";

async function getDefaultOrgId(admin: any): Promise<string | null> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { data } = await admin.from("organizations").select("id").eq("slug", DEFAULT_ORG_SLUG).maybeSingle();
  return data?.id ?? null;
}

export async function createStaffingRequest(input: StaffingRequestInput) {
  const reference = makeRef("BSR");
  const record = {
    id: crypto.randomUUID(),
    reference,
    kind: "staffing_request",
    status: "request_received",
    ...input,
    details: input.details || "",
    createdAt: now(),
    updatedAt: now(),
  };
  const admin = await getAdmin();
  if (admin) {
    const orgId = await getDefaultOrgId(admin);
    const { error } = await admin.from("staffing_requests").insert({
      organization_id: orgId,
      reference,
      full_name: input.fullName,
      email: input.email,
      phone: input.phone,
      location: input.location,
      staffing_area: input.staffingArea,
      position_needed: input.position,
      responsibilities: input.details || null,
      status: "request_received",
    });
    if (error) throw new Error(error.message);
    return { reference, stored: "supabase" as const };
  }
  await appendRecord("staffing_requests", record);
  return { reference, stored: "local" as const };
}

export async function createJobApplication(input: JobApplicationInput) {
  const reference = makeRef("BJA");
  const record = {
    id: crypto.randomUUID(),
    reference,
    kind: "job_application",
    status: "new_application",
    ...input,
    experience: input.experience || "",
    createdAt: now(),
    updatedAt: now(),
  };
  const admin = await getAdmin();
  if (admin) {
    const orgId = await getDefaultOrgId(admin);
    const { error } = await admin.from("job_applications").insert({
      organization_id: orgId,
      reference,
      job_position_id: input.jobPositionId || null,
      full_name: input.fullName,
      email: input.email,
      phone: input.phone,
      address: input.address || null,
      city: input.city || null,
      state: input.state || null,
      experience_summary: input.experience || null,
      skills: input.skills || null,
      qualifications: input.qualifications || null,
      expected_salary: input.expectedSalary || null,
      availability: input.availability || null,
      status: "new_application",
      source: "website",
    });
    if (error) throw new Error(error.message);
    return { reference, stored: "supabase" as const };
  }
  await appendRecord("job_applications", record);
  return { reference, stored: "local" as const };
}

export async function createContactEnquiry(input: ContactInput) {
  const reference = makeRef("BEN");
  const record = {
    id: crypto.randomUUID(),
    reference,
    kind: "contact_enquiry",
    status: "new",
    ...input,
    phone: input.phone || "",
    subject: input.subject || "",
    createdAt: now(),
    updatedAt: now(),
  };
  const admin = await getAdmin();
  if (admin) {
    const orgId = await getDefaultOrgId(admin);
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
    return { reference, stored: "supabase" as const };
  }
  await appendRecord("contact_enquiries", record);
  return { reference, stored: "local" as const };
}

// Generic local collection helpers used by dashboard modules (local/demo mode).
export async function listRecords(collection: string) {
  return readCollection(collection);
}
export async function saveRecord(collection: string, record: Record<string, unknown>) {
  return appendRecord(collection, record);
}
export async function patchRecord(collection: string, id: string, patch: Record<string, unknown>) {
  return updateRecord(collection, id, patch);
}
export async function findRecord(collection: string, id: string) {
  return getRecord(collection, id);
}
export async function removeRecord(collection: string, id: string) {
  const admin = await getAdmin();
  if (admin) {
    // Map local collection names to supabase table names (same for now)
    const table = collection;
    const { error } = await admin.from(table).delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }
  const { deleteRecord } = await import("./local-store");
  return deleteRecord(collection, id);
}
export { makeRef };
