import { NextRequest, NextResponse } from "next/server";
import { listRecords, saveRecord, patchRecord, removeRecord } from "@/lib/services/store";
import { requireAdminApi } from "@/lib/auth/guards";
import { logAudit } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

const ALLOWED = new Set([
  "job_positions", "job_categories", "candidates", "job_applications", "interviews", "interview_feedback",
  "clients", "staffing_requests", "client_registrations", "staff_registrations", "placements", "employees", "employee_documents", "employee_contracts",
  "attendance_records", "leave_types", "leave_requests", "performance_reviews", "payroll_records",
  "employee_exits", "tasks", "notifications", "contact_enquiries", "departments", "communications",
  "onboarding_tasks", "candidate_documents",
  "employee_training", "performance_goals", "compensation_records", "employee_exit_tasks",
  "task_comments", "candidate_matches", "candidate_skills", "candidate_experience",
  "candidate_education", "candidate_references", "client_contacts",
  "staffing_request_requirements", "notification_preferences", "role_permissions",
  "system_settings", "employee_onboarding", "manager_staff_assignments",
  "manager_staff_locations", "manager_reports", "cleaning_bookings",
]);

function ok(collection: string) { return ALLOWED.has(collection); }

function failure(error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  return NextResponse.json({ error: message }, { status: 500 });
}

export async function GET(_req: NextRequest, ctx: { params: Promise<{ collection: string }> }) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const { collection } = await ctx.params;
  if (!ok(collection)) return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  try {
    const items = await listRecords(collection);
    return NextResponse.json({ items });
  } catch (error) {
    return failure(error);
  }
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ collection: string }> }) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const { collection } = await ctx.params;
  if (!ok(collection)) return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  try {
    const body = await req.json();
    const now = new Date().toISOString();
    const record = {
      id: crypto.randomUUID(),
      ...body,
      status: body.status || "active",
      createdAt: now,
      updatedAt: now,
    };
    const saved = await saveRecord(collection, record);
    await logAudit({ action: "record.created", entityType: collection, entityId: String(saved.id), actorEmail: auth.profile?.email ?? null, actorId: auth.profile?.id ?? null, details: { collection } });
    return NextResponse.json({ ok: true, item: saved });
  } catch (error) {
    return failure(error);
  }
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ collection: string }> }) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const { collection } = await ctx.params;
  if (!ok(collection)) return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  try {
    const body = await req.json();
    const { id, ...patch } = body;
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    const updated = await patchRecord(collection, id, patch);
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await logAudit({ action: "record.updated", entityType: collection, entityId: String(id), actorEmail: auth.profile?.email ?? null, actorId: auth.profile?.id ?? null, details: { patchKeys: Object.keys(patch) } });
    return NextResponse.json({ ok: true, item: updated });
  } catch (error) {
    return failure(error);
  }
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ collection: string }> }) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const { collection } = await ctx.params;
  if (!ok(collection)) return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    const removed = await removeRecord(collection, id);
    if (!removed) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await logAudit({ action: "record.deleted", entityType: collection, entityId: String(id), actorEmail: auth.profile?.email ?? null, actorId: auth.profile?.id ?? null });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failure(error);
  }
}
