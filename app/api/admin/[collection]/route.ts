import { NextRequest, NextResponse } from "next/server";
import { listRecords, saveRecord, patchRecord, removeRecord } from "@/lib/services/store";

const ALLOWED = new Set([
  "job_positions","job_categories","candidates","job_applications","interviews","interview_feedback",
  "clients","staffing_requests","placements","employees","employee_documents","employee_contracts",
  "attendance_records","leave_types","leave_requests","performance_reviews","payroll_records",
  "employee_exits","tasks","notifications","contact_enquiries","departments","communications","onboarding_tasks","candidate_matches"
]);

function ok(collection: string) { return ALLOWED.has(collection); }

export async function GET(_req: NextRequest, ctx: { params: Promise<{ collection: string }> }) {
  const { collection } = await ctx.params;
  if (!ok(collection)) return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  const items = await listRecords(collection);
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ collection: string }> }) {
  const { collection } = await ctx.params;
  if (!ok(collection)) return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  const body = await req.json();
  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    ...body,
    status: body.status || "active",
    createdAt: now,
    updatedAt: now,
  };
  await saveRecord(collection, record);
  return NextResponse.json({ ok: true, item: record });
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ collection: string }> }) {
  const { collection } = await ctx.params;
  if (!ok(collection)) return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  const body = await req.json();
  const { id, ...patch } = body;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const updated = await patchRecord(collection, id, patch);
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, item: updated });
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ collection: string }> }) {
  const { collection } = await ctx.params;
  if (!ok(collection)) return NextResponse.json({ error: "Unknown collection" }, { status: 404 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const removed = await removeRecord(collection, id);
  if (!removed) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
