import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { getOrgId } from "@/lib/services/store";
import { camelRow } from "@/lib/services/schema";
import { ATTENDANCE_TIMEZONE, localTimestamp } from "@/lib/services/attendance";

export const dynamic = "force-dynamic";

type Row = Record<string, unknown>;

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ configured: false, records: [], summary: null });
  }

  try {
    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const [recordsRes, employeesRes] = await Promise.all([
      admin
        .from("attendance_records")
        .select("*")
        .eq("organization_id", orgId)
        .order("work_date", { ascending: false })
        .order("clock_in_at", { ascending: false })
        .limit(500),
      admin
        .from("employees")
        .select("id,full_name,employee_code,job_title,department,email,phone")
        .eq("organization_id", orgId),
    ]);
    if (recordsRes.error) throw new Error(recordsRes.error.message);

    const records = (recordsRes.data ?? []) as Row[];
    const staffMap = new Map(
      ((employeesRes.data ?? []) as Row[]).map((e) => [String(e.id), e]),
    );

    const { workDate: today } = localTimestamp();
    const monthPrefix = today.slice(0, 7);
    let onDuty = 0;
    let todayCount = 0;
    let monthMinutes = 0;
    for (const r of records) {
      const clockedIn = Boolean(r.clock_in_at);
      const clockedOut = Boolean(r.clock_out_at);
      if (clockedIn && !clockedOut) onDuty += 1;
      if (String(r.work_date || "") === today && clockedIn) todayCount += 1;
      if (String(r.work_date || "").startsWith(monthPrefix)) monthMinutes += Number(r.worked_minutes || 0);
    }

    return NextResponse.json({
      configured: true,
      timezone: ATTENDANCE_TIMEZONE,
      today,
      summary: {
        todayCount,
        onDuty,
        monthMinutes,
        totalRecords: records.length,
      },
      records: records.map((r) => {
        const staff = r.employee_id ? staffMap.get(String(r.employee_id)) : null;
        return {
          ...camelRow(r),
          employeeName: String(r.employee_name || staff?.full_name || "Staff member"),
          employeeCode: String(staff?.employee_code || ""),
          jobTitle: String(staff?.job_title || ""),
          department: String(staff?.department || ""),
          employeeEmail: String(staff?.email || ""),
          employeePhone: String(staff?.phone || ""),
        };
      }),
    });
  } catch (error) {
    console.error("admin staff-attendance GET error", error);
    return NextResponse.json({ error: "Could not load staff clock records." }, { status: 500 });
  }
}
