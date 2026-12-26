import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { requirePortalRoleApi } from "@/lib/auth/guards";
import { getOrgId } from "@/lib/services/store";
import { camelRow } from "@/lib/services/schema";
import { logAudit } from "@/lib/services/audit";
import {
  ATTENDANCE_TIMEZONE,
  findEmployeeForProfile,
  localTimestamp,
  type EmployeeRecord,
} from "@/lib/services/attendance";

export const dynamic = "force-dynamic";

type AttendanceRow = Record<string, unknown> & {
  id?: string;
  work_date?: string;
  clock_in?: string | null;
  clock_out?: string | null;
  clock_in_at?: string | null;
  clock_out_at?: string | null;
  worked_minutes?: number | null;
  status?: string | null;
};

function formatMinutes(total: number) {
  const minutes = Math.max(0, Math.round(total));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours <= 0) return `${rest}m`;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

async function loadAttendance(admin: ReturnType<typeof createAdminClient>, orgId: string, employeeId: string) {
  const { data, error } = await admin
    .from("attendance_records")
    .select("*")
    .eq("organization_id", orgId)
    .eq("employee_id", employeeId)
    .order("work_date", { ascending: false })
    .limit(90);
  if (error) throw new Error(error.message);
  return (data ?? []) as AttendanceRow[];
}

function buildBundle(employee: EmployeeRecord | null, history: AttendanceRow[], timeZone = ATTENDANCE_TIMEZONE) {
  const now = new Date();
  const ts = localTimestamp(now, timeZone);
  const todayRecord = history.find((row) => String(row.work_date || "") === ts.workDate) ?? null;
  const openRecord =
    history.find(
      (row) => row.clock_in_at && !row.clock_out_at,
    ) ?? null;

  const clockedIn = Boolean(todayRecord?.clock_in_at);
  const clockedOut = Boolean(todayRecord?.clock_out_at);
  const canClockIn = !clockedIn;
  const canClockOut = (clockedIn && !clockedOut) || (!clockedIn && Boolean(openRecord?.clock_in_at));

  const monthPrefix = ts.workDate.slice(0, 7);
  const monthRows = history.filter((row) => String(row.work_date || "").startsWith(monthPrefix));
  const monthMinutes = monthRows.reduce((sum, row) => sum + Number(row.worked_minutes || 0), 0);
  const monthDays = monthRows.filter((row) => row.clock_in_at).length;
  const totalMinutes = history.reduce((sum, row) => sum + Number(row.worked_minutes || 0), 0);
  const lastRecord = history.find((row) => row.clock_in_at) ?? null;

  return {
    timezone: timeZone,
    today: {
      workDate: ts.workDate,
      time: ts.timeShort,
      serverNow: now.toISOString(),
      clockedIn,
      clockedOut,
      canClockIn,
      canClockOut,
      record: todayRecord ? camelRow(todayRecord) : null,
      openRecord: openRecord ? camelRow(openRecord) : null,
    },
    history: history.map(camelRow),
    summary: {
      monthDays,
      monthMinutes,
      monthLabel: monthPrefix,
      totalDays: history.filter((row) => row.clock_in_at).length,
      totalMinutes,
      lastClockInAt: lastRecord?.clock_in_at ?? null,
    },
  };
}

export async function GET() {
  const auth = await requirePortalRoleApi(["employee"]);
  if (!auth.ok) return auth.response;
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Staff portal services are not configured on this deployment." }, { status: 503 });
  }

  try {
    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    let employee: EmployeeRecord | null = null;
    try {
      employee = await findEmployeeForProfile(admin, orgId, {
        id: auth.profile.id,
        email: auth.profile.email,
        fullName: auth.profile.fullName,
      });
    } catch (error) {
      console.error("staff portal employee lookup error", error);
    }

    const history = employee ? await loadAttendance(admin, orgId, String(employee.id)) : [];
    return NextResponse.json({
      configured: true,
      employee: employee ? camelRow(employee) : null,
      ...buildBundle(employee, history),
    });
  } catch (error) {
    console.error("staff portal GET error", error);
    return NextResponse.json({ error: "Could not load your staff dashboard." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requirePortalRoleApi(["employee"]);
  if (!auth.ok) return auth.response;
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 400 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "");
    if (action !== "clock_in" && action !== "clock_out") {
      return NextResponse.json({ error: "Choose clock in or clock out." }, { status: 400 });
    }

    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const profileLike = {
      id: auth.profile.id,
      email: auth.profile.email,
      fullName: auth.profile.fullName,
    };
    const employee = await findEmployeeForProfile(admin, orgId, profileLike, { create: action === "clock_in" });
    if (!employee) {
      return NextResponse.json(
        { error: "You have not clocked in yet today. Clock in first." },
        { status: 400 },
      );
    }

    const now = new Date();
    const ts = localTimestamp(now);
    const nowIso = now.toISOString();
    const employeeId = String(employee.id);

    if (action === "clock_in") {
      const { data: existing, error: existingError } = await admin
        .from("attendance_records")
        .select("*")
        .eq("organization_id", orgId)
        .eq("employee_id", employeeId)
        .eq("work_date", ts.workDate)
        .maybeSingle();
      if (existingError) throw new Error(existingError.message);

      if (existing?.clock_in_at) {
        return NextResponse.json(
          { error: `You already clocked in today at ${ts.timeShort}.`, today: camelRow(existing as Record<string, unknown>) },
          { status: 409 },
        );
      }

      let saved: Record<string, unknown> | null = null;
      if (existing) {
        const { data: updated, error: updateError } = await admin
          .from("attendance_records")
          .update({
            clock_in_at: nowIso,
            clock_in: ts.time,
            status: existing.status && existing.status !== "absent" ? existing.status : "present",
            notes: existing.notes || null,
          })
          .eq("id", String(existing.id))
          .eq("organization_id", orgId)
          .select("*")
          .maybeSingle();
        if (updateError) throw new Error(updateError.message);
        saved = (updated as Record<string, unknown> | null) ?? null;
      } else {
        const { data: created, error: insertError } = await admin
          .from("attendance_records")
          .insert({
            organization_id: orgId,
            employee_id: employeeId,
            employee_name: String(employee.full_name || auth.profile.fullName || auth.profile.email || "Staff member"),
            work_date: ts.workDate,
            clock_in_at: nowIso,
            clock_in: ts.time,
            status: "present",
          })
          .select("*")
          .maybeSingle();
        if (insertError) {
          if (insertError.code === "23505") {
            return NextResponse.json(
              { error: "You already clocked in today." },
              { status: 409 },
            );
          }
          throw new Error(insertError.message);
        }
        saved = (created as Record<string, unknown> | null) ?? null;
      }

      if (!saved) throw new Error("Attendance record was not created.");

      await logAudit({
        action: "staff.clock_in",
        entityType: "attendance_records",
        entityId: String(saved.id),
        actorId: auth.profile.id,
        actorEmail: auth.profile.email,
        details: { employeeId, workDate: ts.workDate, time: ts.time },
      });

      const history = await loadAttendance(admin, orgId, employeeId);
      return NextResponse.json({
        ok: true,
        action,
        message: `Clocked in at ${ts.timeShort}.`,
        record: camelRow(saved),
        ...buildBundle(employee, history),
      });
    }

    // clock_out: prefer today's open record, then the most recent open record
    // from an earlier day (overnight shift).
    const history = await loadAttendance(admin, orgId, employeeId);
    const todayRecord = history.find((row) => String(row.work_date || "") === ts.workDate) ?? null;
    if (todayRecord?.clock_out_at) {
      return NextResponse.json(
        {
          error: `You already clocked out today at ${
            new Date(String(todayRecord.clock_out_at)).toLocaleTimeString("en-GB", {
              timeZone: ATTENDANCE_TIMEZONE,
              hour: "2-digit",
              minute: "2-digit",
              hourCycle: "h23",
            })
          }.`,
          today: camelRow(todayRecord),
        },
        { status: 409 },
      );
    }
    const target =
      todayRecord?.clock_in_at && !todayRecord.clock_out_at
        ? todayRecord
        : history.find((row) => row.clock_in_at && !row.clock_out_at) ?? null;
    if (!target) {
      return NextResponse.json(
        { error: "You have not clocked in yet. Clock in before clocking out." },
        { status: 400 },
      );
    }

    const clockInMs = new Date(String(target.clock_in_at)).getTime();
    const workedMinutes = Number.isFinite(clockInMs)
      ? Math.max(0, Math.round((now.getTime() - clockInMs) / 60000))
      : 0;

    const { data: updated, error: updateError } = await admin
      .from("attendance_records")
      .update({
        clock_out_at: nowIso,
        clock_out: ts.time,
        worked_minutes: workedMinutes,
      })
      .eq("id", String(target.id))
      .eq("organization_id", orgId)
      .select("*")
      .maybeSingle();
    if (updateError) throw new Error(updateError.message);
    if (!updated) throw new Error("Attendance record was not found.");

    await logAudit({
      action: "staff.clock_out",
      entityType: "attendance_records",
      entityId: String(target.id),
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      details: { employeeId, workDate: target.work_date, time: ts.time, workedMinutes },
    });

    const refreshed = await loadAttendance(admin, orgId, employeeId);
    return NextResponse.json({
      ok: true,
      action,
      message: `Clocked out at ${ts.timeShort}. Time worked: ${formatMinutes(workedMinutes)}.`,
      record: camelRow(updated),
      ...buildBundle(employee, refreshed),
    });
  } catch (error) {
    console.error("staff portal POST error", error);
    return NextResponse.json({ error: "Could not record your attendance right now." }, { status: 500 });
  }
}
