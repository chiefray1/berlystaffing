import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { requireManagerApi } from "@/lib/auth/guards";
import { getOrgId, makeRef } from "@/lib/services/store";
import { camelRow, isPlainId } from "@/lib/services/schema";
import { logAudit } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

const REPORT_TYPES = ["daily", "weekly", "monthly", "incident", "attendance", "location", "general"] as const;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseIsoDate(value: string): Date | null {
  if (!DATE_RE.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

/** Monday–Sunday of the week containing `today` (YYYY-MM-DD). */
function currentWeekRange(today: string) {
  const date = parseIsoDate(today) ?? new Date();
  const day = date.getUTCDay();
  const offsetToMonday = (day + 6) % 7;
  const start = new Date(date);
  start.setUTCDate(date.getUTCDate() - offsetToMonday);
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  return { start: isoDate(start), end: isoDate(end) };
}

/** First–last day of the month containing `today` (YYYY-MM-DD). */
function currentMonthRange(today: string) {
  const date = parseIsoDate(today) ?? new Date();
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  const end = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0));
  return { start: isoDate(start), end: isoDate(end) };
}

export async function GET() {
  const auth = await requireManagerApi();
  if (!auth.ok) return auth.response;
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Manager services are not configured on this deployment." }, { status: 503 });
  }

  try {
    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const { data, error } = await admin
      .from("manager_reports")
      .select("*")
      .eq("organization_id", orgId)
      .eq("manager_id", auth.profile.id)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    return NextResponse.json({ reports: ((data ?? []) as Record<string, unknown>[]).map(camelRow) });
  } catch (error) {
    console.error("manager reports GET error", error);
    return NextResponse.json({ error: "Could not load your reports." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireManagerApi();
  if (!auth.ok) return auth.response;
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Manager services are not configured on this deployment." }, { status: 503 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const title = String(body.title ?? "").trim();
    const content = String(body.content ?? "").trim();
    const reportType = String(body.reportType || "daily");
    const location = String(body.location ?? "").trim().slice(0, 300);
    const staffId = String(body.staffId ?? "").trim();
    const reportDateRaw = String(body.reportDate ?? "").trim();
    const reportDate = /^\d{4}-\d{2}-\d{2}$/.test(reportDateRaw)
      ? reportDateRaw
      : new Date().toISOString().slice(0, 10);

    if (title.length < 3) {
      return NextResponse.json({ error: "Give the report a title of at least 3 characters." }, { status: 400 });
    }
    if (title.length > 160) {
      return NextResponse.json({ error: "Report title must be 160 characters or fewer." }, { status: 400 });
    }
    if (content.length < 5) {
      return NextResponse.json({ error: "Write a report message of at least 5 characters." }, { status: 400 });
    }
    if (content.length > 6000) {
      return NextResponse.json({ error: "Report must be 6000 characters or fewer." }, { status: 400 });
    }
    if (!REPORT_TYPES.includes(reportType as (typeof REPORT_TYPES)[number])) {
      return NextResponse.json({ error: "Choose a valid report type." }, { status: 400 });
    }

    const periodStartRaw = String(body.periodStart ?? "").trim();
    const periodEndRaw = String(body.periodEnd ?? "").trim();
    let periodStart: string | null = null;
    let periodEnd: string | null = null;
    if (periodStartRaw || periodEndRaw) {
      if (!parseIsoDate(periodStartRaw) || !parseIsoDate(periodEndRaw)) {
        return NextResponse.json(
          { error: "Provide both a valid period start and period end date." },
          { status: 400 },
        );
      }
      if (periodEndRaw < periodStartRaw) {
        return NextResponse.json(
          { error: "The period end date must be on or after the period start date." },
          { status: 400 },
        );
      }
      periodStart = periodStartRaw;
      periodEnd = periodEndRaw;
    } else if (reportType === "weekly" || reportType === "monthly") {
      const today = new Date().toISOString().slice(0, 10);
      const range = reportType === "weekly" ? currentWeekRange(today) : currentMonthRange(today);
      periodStart = range.start;
      periodEnd = range.end;
    }

    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });
    const managerId = auth.profile.id;

    let linkedStaffId: string | null = null;
    if (staffId) {
      if (!isPlainId(staffId)) {
        return NextResponse.json({ error: "Invalid staff selection." }, { status: 400 });
      }
      const { data: assignment } = await admin
        .from("manager_staff_assignments")
        .select("id")
        .eq("organization_id", orgId)
        .eq("manager_id", managerId)
        .eq("staff_id", staffId)
        .limit(1)
        .maybeSingle();
      if (!assignment) {
        return NextResponse.json({ error: "You can only link reports to staff assigned to you." }, { status: 400 });
      }
      linkedStaffId = staffId;
    }

    const reference = makeRef("MRP");
    const { data: created, error: insertError } = await admin
      .from("manager_reports")
      .insert({
        organization_id: orgId,
        reference,
        manager_id: managerId,
        staff_id: linkedStaffId,
        report_type: reportType,
        title,
        content,
        location: location || null,
        report_date: reportDate,
        period_start: periodStart,
        period_end: periodEnd,
        status: "submitted",
      })
      .select("*")
      .single();
    if (insertError) throw new Error(insertError.message);

    try {
      await admin.from("notifications").insert({
        organization_id: orgId,
        title: "New manager report",
        message: `${auth.profile.fullName || auth.profile.email || "A manager"} submitted "${title}" (${reference}).`,
        type: "manager_report",
        link: "/dashboard/manager-reports",
        status: "unread",
      });
    } catch {
      // notifications are non-critical
    }

    await logAudit({
      action: "manager.report.submitted",
      entityType: "manager_reports",
      entityId: String(created.id),
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      details: { reference, reportType, staffId: linkedStaffId, periodStart, periodEnd },
    });

    return NextResponse.json({ ok: true, report: camelRow(created) }, { status: 201 });
  } catch (error) {
    console.error("manager reports POST error", error);
    return NextResponse.json({ error: "Could not submit your report right now." }, { status: 500 });
  }
}
