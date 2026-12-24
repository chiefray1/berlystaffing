import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { getOrgId } from "@/lib/services/store";
import { camelRow, isPlainId } from "@/lib/services/schema";
import { logAudit } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

const ACTIVE_ASSIGNMENT_EXCLUDED = ["completed", "ended", "inactive"];

type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  is_active: boolean | null;
  created_at: string | null;
};

export async function GET() {
  const auth = await requireAdminApi(["super_admin"]);
  if (!auth.ok) return auth.response;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({
      configured: false,
      managers: [],
      employees: [],
      assignments: [],
      pendingReports: 0,
      totalReports: 0,
    });
  }

  try {
    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const [profilesRes, employeesRes, assignmentsRes, reportsRes] = await Promise.all([
      admin
        .from("profiles")
        .select("id,full_name,email,phone,is_active,created_at")
        .eq("organization_id", orgId)
        .order("created_at", { ascending: false }),
      admin
        .from("employees")
        .select("id,employee_code,full_name,email,phone,job_title,department,employment_type,work_location,status,hire_date")
        .eq("organization_id", orgId)
        .order("full_name", { ascending: true }),
      admin
        .from("manager_staff_assignments")
        .select("*")
        .eq("organization_id", orgId)
        .order("created_at", { ascending: false }),
      admin
        .from("manager_reports")
        .select("id,manager_id,status,title,created_at")
        .eq("organization_id", orgId)
        .order("created_at", { ascending: false }),
    ]);

    if (profilesRes.error) throw new Error(profilesRes.error.message);
    if (employeesRes.error) throw new Error(employeesRes.error.message);
    if (assignmentsRes.error) throw new Error(assignmentsRes.error.message);
    if (reportsRes.error) throw new Error(reportsRes.error.message);

    const profiles = (profilesRes.data ?? []) as unknown as ProfileRow[];
    const profileIds = profiles.map((p) => p.id);
    const { data: rolesData } = profileIds.length
      ? await admin.from("user_roles").select("user_id,role").in("user_id", profileIds)
      : { data: [] as { user_id: string; role: string }[] };

    const roleMap = new Map<string, string[]>();
    for (const row of (rolesData ?? []) as { user_id: string; role: string }[]) {
      const list = roleMap.get(row.user_id) ?? [];
      list.push(row.role);
      roleMap.set(row.user_id, list);
    }

    const profileMap = new Map(profiles.map((p) => [p.id, p]));
    const employees = (employeesRes.data ?? []) as Record<string, unknown>[];
    const staffMap = new Map(employees.map((s) => [String(s.id), s]));
    const assignments = (assignmentsRes.data ?? []) as Record<string, unknown>[];
    const reports = (reportsRes.data ?? []) as Record<string, unknown>[];

    const isActiveStatus = (value: unknown) =>
      !ACTIVE_ASSIGNMENT_EXCLUDED.includes(String(value || "active"));

    const managers = profiles
      .filter((p) => (roleMap.get(p.id) ?? []).includes("manager"))
      .map((p) => {
        const ownAssignments = assignments.filter((a) => String(a.manager_id) === p.id);
        const ownReports = reports.filter((r) => String(r.manager_id) === p.id);
        return {
          id: p.id,
          fullName: p.full_name,
          email: p.email,
          phone: p.phone,
          isActive: p.is_active !== false,
          createdAt: p.created_at,
          roles: roleMap.get(p.id) ?? [],
          assignedCount: ownAssignments.filter((a) => isActiveStatus(a.status)).length,
          reportsCount: ownReports.length,
          pendingReports: ownReports.filter((r) => String(r.status) === "submitted").length,
        };
      });

    const enrichedAssignments = assignments.map((a) => {
      const manager = profileMap.get(String(a.manager_id));
      const staff = staffMap.get(String(a.staff_id));
      return {
        ...camelRow(a),
        managerName: manager?.full_name || manager?.email || "Manager",
        managerEmail: manager?.email || "",
        staffName: String(staff?.full_name || "Staff member"),
        staffJobTitle: String(staff?.job_title || ""),
        staffPhone: String(staff?.phone || ""),
        staffEmail: String(staff?.email || ""),
        staffCode: String(staff?.employee_code || ""),
        staffStatus: String(staff?.status || ""),
      };
    });

    return NextResponse.json({
      configured: true,
      managers,
      employees: employees.map(camelRow),
      assignments: enrichedAssignments,
      pendingReports: reports.filter((r) => String(r.status) === "submitted").length,
      totalReports: reports.length,
    });
  } catch (error) {
    console.error("admin managers GET error", error);
    return NextResponse.json({ error: "Could not load managers and assignments." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(["super_admin"]);
  if (!auth.ok) return auth.response;
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 400 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim().slice(0, 40);
    const password = String(body.password ?? "");

    if (fullName.length < 2) {
      return NextResponse.json({ error: "Enter the manager's full name." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, role: "manager" },
    });
    if (createError || !created.user) {
      return NextResponse.json(
        { error: createError?.message || "Could not create the manager account." },
        { status: 400 },
      );
    }

    const { error: profileError } = await admin.from("profiles").upsert({
      id: created.user.id,
      organization_id: orgId,
      full_name: fullName,
      email,
      phone: phone || null,
      is_active: true,
    });
    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 500 });
    }

    const { error: roleError } = await admin.from("user_roles").upsert(
      { user_id: created.user.id, organization_id: orgId, role: "manager" },
      { onConflict: "user_id,organization_id,role" },
    );
    if (roleError) {
      return NextResponse.json({ error: roleError.message }, { status: 500 });
    }

    await logAudit({
      action: "manager.created",
      entityType: "profiles",
      entityId: created.user.id,
      actorId: auth.profile?.id ?? null,
      actorEmail: auth.profile?.email ?? null,
      details: { email, fullName },
    });

    return NextResponse.json({ ok: true, userId: created.user.id }, { status: 201 });
  } catch (error) {
    console.error("admin managers POST error", error);
    return NextResponse.json({ error: "Could not create the manager account." }, { status: 500 });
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
    const userId = String(body.userId || "");
    if (!isPlainId(userId)) {
      return NextResponse.json({ error: "A valid manager id is required." }, { status: 400 });
    }
    if (typeof body.isActive !== "boolean") {
      return NextResponse.json({ error: "isActive must be true or false." }, { status: 400 });
    }

    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const { data: roleRow } = await admin
      .from("user_roles")
      .select("id")
      .eq("user_id", userId)
      .eq("organization_id", orgId)
      .eq("role", "manager")
      .limit(1)
      .maybeSingle();
    if (!roleRow) {
      return NextResponse.json({ error: "This account is not a manager." }, { status: 400 });
    }

    const { error: updateError } = await admin
      .from("profiles")
      .update({ is_active: body.isActive })
      .eq("id", userId)
      .eq("organization_id", orgId);
    if (updateError) throw new Error(updateError.message);

    try {
      await admin.auth.admin.updateUserById(userId, {
        ban_duration: body.isActive ? "none" : "876000h",
      });
    } catch {
      // ban is best-effort (older GoTrue versions)
    }

    await logAudit({
      action: "manager.updated",
      entityType: "profiles",
      entityId: userId,
      actorId: auth.profile?.id ?? null,
      actorEmail: auth.profile?.email ?? null,
      details: { isActive: body.isActive },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("admin managers PATCH error", error);
    return NextResponse.json({ error: "Could not update the manager account." }, { status: 500 });
  }
}
