import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { getSessionProfile } from "@/lib/auth/session";
import { getOrgId } from "@/lib/services/store";

export const dynamic = "force-dynamic";

async function loadBundle(userId: string, email: string | null, orgId: string | null) {
  const admin = createAdminClient();

  let employeeQuery = admin.from("employees").select("*").eq("organization_id", orgId);
  employeeQuery = email
    ? employeeQuery.or(`user_id.eq.${userId},email.eq.${email}`)
    : employeeQuery.eq("user_id", userId);
  const { data: employee } = await employeeQuery.limit(1).maybeSingle();

  const employeeId = employee?.id ?? null;

  const [leave, documents, payslips, tasks, notifications, contracts] = await Promise.all([
    employeeId
      ? admin.from("leave_requests").select("*").eq("employee_id", employeeId).order("created_at", { ascending: false })
      : admin.from("leave_requests").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    employeeId
      ? admin.from("employee_documents").select("*").eq("employee_id", employeeId).order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    employeeId
      ? admin.from("payroll_records").select("*").eq("employee_id", employeeId).order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    admin.from("tasks").select("*").eq("assigned_to_id", userId).order("created_at", { ascending: false }),
    admin.from("notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(20),
    employeeId
      ? admin.from("employee_contracts").select("*").eq("employee_id", employeeId).order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
  ]);

  return {
    employee: employee ?? null,
    leave: leave.data ?? [],
    documents: documents.data ?? [],
    payslips: payslips.data ?? [],
    contracts: contracts.data ?? [],
    tasks: tasks.data ?? [],
    notifications: notifications.data ?? [],
  };
}

export async function GET(req: NextRequest) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ demo: true, employee: null, leave: [], documents: [], payslips: [], tasks: [], notifications: [] });
  }

  const profile = await getSessionProfile();
  if (!profile) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const lookupEmail = (searchParams.get("email") || "").trim().toLowerCase();

  const admin = createAdminClient();
  const orgId = await getOrgId(admin);
  const email = profile.email?.toLowerCase() ?? null;

  const bundle = await loadBundle(profile.id, email, orgId);

  if (bundle.employee || !lookupEmail || lookupEmail !== email) {
    return NextResponse.json({ ...bundle, demo: false });
  }
  return NextResponse.json({ ...bundle, demo: false });
}

export async function POST(req: NextRequest) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 400 });
  }

  const profile = await getSessionProfile();
  if (!profile) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const leaveType = String(body.leaveType || "").trim();
  const startDate = String(body.startDate || "");
  const endDate = String(body.endDate || "");
  const reason = String(body.reason || "").trim();

  if (!leaveType || !startDate || !endDate) {
    return NextResponse.json({ error: "Leave type, start date and end date are required." }, { status: 400 });
  }
  if (new Date(endDate) < new Date(startDate)) {
    return NextResponse.json({ error: "End date must be on or after the start date." }, { status: 400 });
  }

  const admin = createAdminClient();
  const orgId = await getOrgId(admin);
  const email = profile.email?.toLowerCase() ?? null;

  let employeeQuery = admin.from("employees").select("id,full_name").eq("organization_id", orgId);
  employeeQuery = email ? employeeQuery.or(`user_id.eq.${profile.id},email.eq.${email}`) : employeeQuery.eq("user_id", profile.id);
  const { data: employee } = await employeeQuery.limit(1).maybeSingle();

  const days = Math.max(
    1,
    Math.round((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86_400_000) + 1,
  );

  const { data, error } = await admin.from("leave_requests").insert({
    organization_id: orgId,
    employee_id: employee?.id ?? null,
    user_id: profile.id,
    employee_name: employee?.full_name ?? profile.fullName ?? profile.email,
    leave_type: leaveType,
    start_date: startDate,
    end_date: endDate,
    days,
    reason: reason || null,
    status: "pending",
  }).select("*").single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await admin.from("notifications").insert({
    organization_id: orgId,
    title: "New leave request",
    message: `${employee?.full_name ?? profile.email} requested ${leaveType} (${days} day${days === 1 ? "" : "s"}).`,
    type: "leave_request",
    link: "/dashboard/attendance",
    status: "unread",
  });

  return NextResponse.json({ ok: true, leave: data });
}
