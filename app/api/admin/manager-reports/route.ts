import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { getOrgId } from "@/lib/services/store";
import { camelRow, isPlainId } from "@/lib/services/schema";
import { logAudit } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

const REPORT_STATUSES = ["submitted", "reviewed", "acknowledged"] as const;

export async function GET() {
  const auth = await requireAdminApi(["super_admin"]);
  if (!auth.ok) return auth.response;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ configured: false, reports: [] });
  }

  try {
    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const { data: reportRows, error } = await admin
      .from("manager_reports")
      .select("*")
      .eq("organization_id", orgId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    const reports = (reportRows ?? []) as Record<string, unknown>[];

    const { data: profileRows } = await admin
      .from("profiles")
      .select("id,full_name,email")
      .eq("organization_id", orgId);
    const profileMap = new Map(
      ((profileRows ?? []) as { id: string; full_name: string | null; email: string | null }[]).map(
        (p) => [p.id, p],
      ),
    );

    const { data: employeeRows } = await admin
      .from("employees")
      .select("id,full_name,job_title")
      .eq("organization_id", orgId);
    const staffMap = new Map(
      ((employeeRows ?? []) as { id: string; full_name: string | null; job_title: string | null }[]).map(
        (s) => [s.id, s],
      ),
    );

    return NextResponse.json({
      configured: true,
      reports: reports.map((r) => {
        const manager = profileMap.get(String(r.manager_id));
        const staff = r.staff_id ? staffMap.get(String(r.staff_id)) : null;
        return {
          ...camelRow(r),
          managerName: manager?.full_name || manager?.email || "Manager",
          managerEmail: manager?.email || "",
          staffName: staff?.full_name || null,
          staffJobTitle: staff?.job_title || null,
        };
      }),
    });
  } catch (error) {
    console.error("admin manager-reports GET error", error);
    return NextResponse.json({ error: "Could not load manager reports." }, { status: 500 });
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
      return NextResponse.json({ error: "A valid report id is required." }, { status: 400 });
    }
    if (!REPORT_STATUSES.includes(status as (typeof REPORT_STATUSES)[number])) {
      return NextResponse.json({ error: "Invalid report status." }, { status: 400 });
    }

    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const { data: existing } = await admin
      .from("manager_reports")
      .select("*")
      .eq("id", id)
      .eq("organization_id", orgId)
      .maybeSingle();
    if (!existing) return NextResponse.json({ error: "Report not found." }, { status: 404 });

    const reviewNote =
      "reviewNote" in body
        ? String(body.reviewNote ?? "").trim().slice(0, 2000) || null
        : (existing.review_note as string | null) ?? null;
    const nowIso = new Date().toISOString();
    const patch = {
      status,
      review_note: reviewNote,
      reviewed_by: status === "submitted" ? null : (auth.profile?.id ?? null),
      reviewed_at: status === "submitted" ? null : nowIso,
    };

    const { data: updated, error: updateError } = await admin
      .from("manager_reports")
      .update(patch)
      .eq("id", id)
      .eq("organization_id", orgId)
      .select("*")
      .maybeSingle();
    if (updateError) throw new Error(updateError.message);

    if (status !== "submitted" && existing.manager_id) {
      try {
        await admin.from("notifications").insert({
          organization_id: orgId,
          user_id: existing.manager_id,
          title: status === "acknowledged" ? "Report acknowledged" : "Report reviewed",
          message: `Your report "${existing.title}" (${existing.reference}) was ${status === "acknowledged" ? "acknowledged" : "reviewed"} by the superadmin.${reviewNote ? ` Note: ${reviewNote}` : ""}`,
          type: "manager_report",
          link: "/managers",
          status: "unread",
        });
      } catch {
        // notifications are non-critical
      }
    }

    await logAudit({
      action: "manager.report.reviewed",
      entityType: "manager_reports",
      entityId: id,
      actorId: auth.profile?.id ?? null,
      actorEmail: auth.profile?.email ?? null,
      details: { status, managerId: existing.manager_id, reviewNote },
    });

    return NextResponse.json({ ok: true, report: camelRow(updated) });
  } catch (error) {
    console.error("admin manager-reports PATCH error", error);
    return NextResponse.json({ error: "Could not update the report." }, { status: 500 });
  }
}
