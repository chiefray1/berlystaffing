import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { patchRecord } from "@/lib/services/store";
import { logAudit } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  if (!isSupabaseAdminConfigured()) return NextResponse.json({ error: "Supabase is not configured." }, { status: 400 });

  const { id } = await ctx.params;
  const admin = createAdminClient();

  const { data: application, error } = await admin.from("job_applications").select("*").eq("id", id).maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!application) return NextResponse.json({ error: "Application not found." }, { status: 404 });

  const [history, interviews, candidate] = await Promise.all([
    admin.from("application_status_history").select("*").eq("application_id", id).order("created_at", { ascending: true }),
    admin.from("interviews").select("*").eq("application_id", id).order("scheduled_at", { ascending: false }),
    application.candidate_id
      ? admin.from("candidates").select("*").eq("id", application.candidate_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  return NextResponse.json({
    application,
    history: history.data ?? [],
    interviews: interviews.data ?? [],
    candidate: candidate.data ?? null,
  });
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  if (!isSupabaseAdminConfigured()) return NextResponse.json({ error: "Supabase is not configured." }, { status: 400 });

  const { id } = await ctx.params;
  const body = await req.json().catch(() => ({}));
  if (!body.status) return NextResponse.json({ error: "status is required." }, { status: 400 });

  const updated = await patchRecord("job_applications", id, {
    status: body.status,
    notes: body.note ?? undefined,
  });
  if (!updated) return NextResponse.json({ error: "Application not found." }, { status: 404 });

  const admin = createAdminClient();
  if (body.scheduleInterview && body.interviewAt) {
    await admin.from("interviews").insert({
      organization_id: updated.organizationId ?? updated.organization_id ?? null,
      application_id: id,
      candidate_name: updated.fullName ?? updated.full_name ?? null,
      position: updated.position ?? null,
      interview_type: body.interviewType || "video",
      scheduled_at: body.interviewAt,
      location: body.interviewLocation || null,
      interviewer: body.interviewer || null,
      status: "scheduled",
    });
  }

  await logAudit({
    action: "application.status_changed",
    entityType: "job_applications",
    entityId: id,
    actorId: auth.profile?.id ?? null,
    actorEmail: auth.profile?.email ?? null,
    details: { status: body.status },
  });

  return NextResponse.json({ ok: true, item: updated });
}
