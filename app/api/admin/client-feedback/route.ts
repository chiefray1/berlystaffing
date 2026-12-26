import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { getOrgId } from "@/lib/services/store";
import { camelRow, isPlainId } from "@/lib/services/schema";
import { logAudit } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

const FEEDBACK_STATUSES = ["submitted", "under_review", "resolved"] as const;

type Row = Record<string, unknown>;

export async function GET() {
  const auth = await requireAdminApi(["super_admin"]);
  if (!auth.ok) return auth.response;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ configured: false, feedback: [] });
  }

  try {
    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const { data: feedbackRows, error } = await admin
      .from("client_feedback")
      .select("*")
      .eq("organization_id", orgId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    const feedback = (feedbackRows ?? []) as Row[];

    const { data: profileRows } = await admin
      .from("profiles")
      .select("id,full_name,email,phone")
      .eq("organization_id", orgId);
    const profileMap = new Map(
      ((profileRows ?? []) as Row[]).map((p) => [String(p.id), p]),
    );

    const { data: employeeRows } = await admin
      .from("employees")
      .select("id,full_name,job_title")
      .eq("organization_id", orgId);
    const staffMap = new Map(
      ((employeeRows ?? []) as Row[]).map((s) => [String(s.id), s]),
    );

    return NextResponse.json({
      configured: true,
      feedback: feedback.map((f) => {
        const client = profileMap.get(String(f.client_user_id));
        const staff = f.staff_id ? staffMap.get(String(f.staff_id)) : null;
        const reviewer = f.reviewed_by ? profileMap.get(String(f.reviewed_by)) : null;
        return {
          ...camelRow(f),
          clientName: (client?.full_name as string | null) || (client?.email as string | null) || "Client",
          clientEmail: (client?.email as string | null) || "",
          clientPhone: (client?.phone as string | null) || "",
          staffName: (staff?.full_name as string | null) || null,
          staffJobTitle: (staff?.job_title as string | null) || null,
          reviewerName: (reviewer?.full_name as string | null) || (reviewer?.email as string | null) || null,
        };
      }),
    });
  } catch (error) {
    console.error("admin client-feedback GET error", error);
    return NextResponse.json({ error: "Could not load client feedback." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApi(["super_admin"]);
  if (!auth.ok) return auth.response;
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 400 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const id = String(body.id || "");
    const status = String(body.status || "");
    if (!isPlainId(id)) {
      return NextResponse.json({ error: "A valid feedback id is required." }, { status: 400 });
    }
    if (!FEEDBACK_STATUSES.includes(status as (typeof FEEDBACK_STATUSES)[number])) {
      return NextResponse.json({ error: "Invalid feedback status." }, { status: 400 });
    }

    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const { data: existing } = await admin
      .from("client_feedback")
      .select("*")
      .eq("id", id)
      .eq("organization_id", orgId)
      .maybeSingle();
    if (!existing) return NextResponse.json({ error: "Feedback not found." }, { status: 404 });

    const reviewNote =
      "reviewNote" in body
        ? String(body.reviewNote ?? "").trim().slice(0, 2000) || null
        : ((existing.review_note as string | null) ?? null);
    const nowIso = new Date().toISOString();
    const patch = {
      status,
      review_note: reviewNote,
      reviewed_by: status === "submitted" ? null : (auth.profile?.id ?? null),
      reviewed_at: status === "submitted" ? null : nowIso,
    };

    const { data: updated, error: updateError } = await admin
      .from("client_feedback")
      .update(patch)
      .eq("id", id)
      .eq("organization_id", orgId)
      .select("*")
      .maybeSingle();
    if (updateError) throw new Error(updateError.message);

    if (status !== "submitted" && existing.client_user_id) {
      try {
        const kind = String(existing.feedback_type || "feedback") === "complaint" ? "complaint" : "feedback";
        await admin.from("notifications").insert({
          organization_id: orgId,
          user_id: existing.client_user_id,
          title: `Update on your ${kind}`,
          message: `Your ${kind} "${String(existing.subject || "")}" (${String(existing.reference || "")}) was marked ${
            status === "under_review" ? "under review" : "resolved"
          } by the superadmin.${reviewNote ? ` Note: ${reviewNote}` : ""}`,
          type: "client_feedback",
          link: "/client-portal",
          status: "unread",
        });
      } catch {
        // notifications are non-critical
      }
    }

    await logAudit({
      action: "client.feedback.updated",
      entityType: "client_feedback",
      entityId: id,
      actorId: auth.profile?.id ?? null,
      actorEmail: auth.profile?.email ?? null,
      details: { status, clientUserId: existing.client_user_id, reviewNote },
    });

    return NextResponse.json({ ok: true, feedback: camelRow(updated) });
  } catch (error) {
    console.error("admin client-feedback PATCH error", error);
    return NextResponse.json({ error: "Could not update the feedback." }, { status: 500 });
  }
}
