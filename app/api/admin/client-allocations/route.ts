import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { getOrgId } from "@/lib/services/store";
import { camelRow, isPlainId } from "@/lib/services/schema";
import { logAudit } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

const ALLOCATION_STATUSES = ["active", "on_duty", "off_duty", "on_leave", "completed", "ended", "inactive"] as const;
const INACTIVE_STATUSES = ["completed", "ended", "inactive"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

type Row = Record<string, unknown>;

function isValidDate(value: string) {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime());
}

function normDate(value: unknown) {
  const v = String(value ?? "").trim();
  return v === "" ? null : v;
}

export async function GET() {
  const auth = await requireAdminApi(["super_admin"]);
  if (!auth.ok) return auth.response;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ configured: false, clients: [], employees: [], allocations: [] });
  }

  try {
    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const [profilesRes, rolesRes, employeesRes, allocationsRes] = await Promise.all([
      admin
        .from("profiles")
        .select("id,full_name,email,phone,is_active,created_at")
        .eq("organization_id", orgId)
        .order("created_at", { ascending: false }),
      admin.from("user_roles").select("user_id,role").eq("organization_id", orgId),
      admin
        .from("employees")
        .select("id,employee_code,full_name,email,phone,job_title,department,employment_type,work_location,status,user_id")
        .eq("organization_id", orgId)
        .order("full_name", { ascending: true }),
      admin
        .from("client_staff_allocations")
        .select("*")
        .eq("organization_id", orgId)
        .order("created_at", { ascending: false }),
    ]);
    if (profilesRes.error) throw new Error(profilesRes.error.message);
    if (employeesRes.error) throw new Error(employeesRes.error.message);
    if (allocationsRes.error) throw new Error(allocationsRes.error.message);

    const profiles = (profilesRes.data ?? []) as Row[];
    const roleMap = new Map<string, string[]>();
    for (const r of (rolesRes.data ?? []) as { user_id: string; role: string }[]) {
      const list = roleMap.get(r.user_id) ?? [];
      list.push(r.role);
      roleMap.set(r.user_id, list);
    }

    const profileMap = new Map(profiles.map((p) => [String(p.id), p]));
    const employees = (employeesRes.data ?? []) as Row[];
    const employeeMap = new Map(employees.map((e) => [String(e.id), e]));

    const clients = profiles
      .map((p) => ({
        id: String(p.id),
        fullName: (p.full_name as string | null) ?? null,
        email: (p.email as string | null) ?? null,
        phone: (p.phone as string | null) ?? null,
        isActive: p.is_active !== false,
        createdAt: (p.created_at as string | null) ?? null,
        roles: roleMap.get(String(p.id)) ?? [],
      }))
      .filter((p) => p.roles.includes("client"));

    const allocations = ((allocationsRes.data ?? []) as Row[]).map((a) => {
      const client = profileMap.get(String(a.client_user_id));
      const staff = employeeMap.get(String(a.employee_id));
      return {
        ...camelRow(a),
        clientName: (client?.full_name as string | null) || (client?.email as string | null) || "Client",
        clientEmail: (client?.email as string | null) || "",
        staffName: (staff?.full_name as string | null) || "Staff member",
        staffJobTitle: (staff?.job_title as string | null) || "",
        staffCode: (staff?.employee_code as string | null) || "",
        staffPhone: (staff?.phone as string | null) || "",
        staffEmail: (staff?.email as string | null) || "",
        staffStatus: (staff?.status as string | null) || "",
      };
    });

    return NextResponse.json({
      configured: true,
      clients,
      employees: employees.map(camelRow),
      allocations,
    });
  } catch (error) {
    console.error("admin client-allocations GET error", error);
    return NextResponse.json({ error: "Could not load client allocations." }, { status: 500 });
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
    const clientUserId = String(body.clientUserId || "");
    const employeeId = String(body.employeeId || "");
    const position = String(body.position ?? "").trim().slice(0, 160);
    const workLocation = String(body.workLocation ?? "").trim().slice(0, 300);
    const startDate = normDate(body.startDate);
    const endDate = normDate(body.endDate);
    const notes = String(body.notes ?? "").trim().slice(0, 2000);

    if (!isPlainId(clientUserId)) {
      return NextResponse.json({ error: "Select a client account to allocate the staff to." }, { status: 400 });
    }
    if (!isPlainId(employeeId)) {
      return NextResponse.json({ error: "Select a staff member to allocate." }, { status: 400 });
    }
    if (startDate && !isValidDate(startDate)) {
      return NextResponse.json({ error: "Enter a valid start date." }, { status: 400 });
    }
    if (endDate && !isValidDate(endDate)) {
      return NextResponse.json({ error: "Enter a valid end date." }, { status: 400 });
    }
    if (startDate && endDate && endDate < startDate) {
      return NextResponse.json({ error: "End date must be on or after the start date." }, { status: 400 });
    }

    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const { data: clientRole } = await admin
      .from("user_roles")
      .select("id")
      .eq("organization_id", orgId)
      .eq("user_id", clientUserId)
      .eq("role", "client")
      .limit(1)
      .maybeSingle();
    if (!clientRole) {
      return NextResponse.json({ error: "The selected account is not a client account." }, { status: 400 });
    }

    const { data: employee } = await admin
      .from("employees")
      .select("id,full_name,job_title")
      .eq("id", employeeId)
      .eq("organization_id", orgId)
      .maybeSingle();
    if (!employee) {
      return NextResponse.json({ error: "The selected staff member was not found." }, { status: 404 });
    }

    const { data: existingRows } = await admin
      .from("client_staff_allocations")
      .select("id,status")
      .eq("organization_id", orgId)
      .eq("employee_id", employeeId);
    const activeExisting = ((existingRows ?? []) as { id: string; status?: string | null }[]).find(
      (row) => !INACTIVE_STATUSES.includes(String(row.status || "active")),
    );
    if (activeExisting) {
      return NextResponse.json(
        { error: "This staff member already has an active client allocation. End or remove it first." },
        { status: 409 },
      );
    }

    const { data: created, error: insertError } = await admin
      .from("client_staff_allocations")
      .insert({
        organization_id: orgId,
        client_user_id: clientUserId,
        employee_id: employeeId,
        position: position || null,
        work_location: workLocation || null,
        start_date: startDate,
        end_date: endDate,
        status: "active",
        notes: notes || null,
        allocated_by: auth.profile?.id ?? null,
      })
      .select("*")
      .single();
    if (insertError) {
      if (insertError.code === "23505") {
        return NextResponse.json(
          { error: "This staff member already has an active client allocation." },
          { status: 409 },
        );
      }
      throw new Error(insertError.message);
    }

    try {
      await admin.from("notifications").insert({
        organization_id: orgId,
        user_id: clientUserId,
        title: "New staff allocated to you",
        message: `${String(employee.full_name || "A staff member")}${
          employee.job_title ? ` (${String(employee.job_title)})` : ""
        } has been allocated to you${workLocation ? ` at ${workLocation}` : ""}.`,
        type: "client_allocation",
        link: "/client-portal",
        status: "unread",
      });
    } catch {
      // notifications are non-critical
    }

    await logAudit({
      action: "client.staff.allocated",
      entityType: "client_staff_allocations",
      entityId: String(created.id),
      actorId: auth.profile?.id ?? null,
      actorEmail: auth.profile?.email ?? null,
      details: { clientUserId, employeeId, position, workLocation, startDate, endDate },
    });

    return NextResponse.json({ ok: true, allocation: camelRow(created) }, { status: 201 });
  } catch (error) {
    console.error("admin client-allocations POST error", error);
    return NextResponse.json({ error: "Could not allocate the staff member." }, { status: 500 });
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
    if (!isPlainId(id)) {
      return NextResponse.json({ error: "A valid allocation id is required." }, { status: 400 });
    }

    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const { data: existing } = await admin
      .from("client_staff_allocations")
      .select("*")
      .eq("id", id)
      .eq("organization_id", orgId)
      .maybeSingle();
    if (!existing) return NextResponse.json({ error: "Allocation not found." }, { status: 404 });

    const patch: Record<string, unknown> = {};
    if ("status" in body) {
      const status = String(body.status || "");
      if (!ALLOCATION_STATUSES.includes(status as (typeof ALLOCATION_STATUSES)[number])) {
        return NextResponse.json({ error: "Invalid allocation status." }, { status: 400 });
      }
      patch.status = status;
    }
    if ("position" in body) {
      patch.position = String(body.position ?? "").trim().slice(0, 160) || null;
    }
    if ("workLocation" in body) {
      patch.work_location = String(body.workLocation ?? "").trim().slice(0, 300) || null;
    }
    if ("notes" in body) {
      patch.notes = String(body.notes ?? "").trim().slice(0, 2000) || null;
    }
    if ("startDate" in body || "endDate" in body) {
      const nextStart = "startDate" in body ? normDate(body.startDate) : normDate(existing.start_date);
      const nextEnd = "endDate" in body ? normDate(body.endDate) : normDate(existing.end_date);
      if (nextStart && !isValidDate(nextStart)) {
        return NextResponse.json({ error: "Enter a valid start date." }, { status: 400 });
      }
      if (nextEnd && !isValidDate(nextEnd)) {
        return NextResponse.json({ error: "Enter a valid end date." }, { status: 400 });
      }
      if (nextStart && nextEnd && nextEnd < nextStart) {
        return NextResponse.json({ error: "End date must be on or after the start date." }, { status: 400 });
      }
      patch.start_date = nextStart;
      patch.end_date = nextEnd;
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "No changes were provided." }, { status: 400 });
    }

    const { data: updated, error: updateError } = await admin
      .from("client_staff_allocations")
      .update(patch)
      .eq("id", id)
      .eq("organization_id", orgId)
      .select("*")
      .maybeSingle();
    if (updateError) {
      if (updateError.code === "23505") {
        return NextResponse.json(
          { error: "This staff member already has another active client allocation." },
          { status: 409 },
        );
      }
      throw new Error(updateError.message);
    }

    await logAudit({
      action: "client.staff.allocation_updated",
      entityType: "client_staff_allocations",
      entityId: id,
      actorId: auth.profile?.id ?? null,
      actorEmail: auth.profile?.email ?? null,
      details: { fields: Object.keys(patch) },
    });

    return NextResponse.json({ ok: true, allocation: camelRow(updated) });
  } catch (error) {
    console.error("admin client-allocations PATCH error", error);
    return NextResponse.json({ error: "Could not update the allocation." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi(["super_admin"]);
  if (!auth.ok) return auth.response;
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 400 });
  }

  try {
    const id = new URL(req.url).searchParams.get("id") || "";
    if (!isPlainId(id)) {
      return NextResponse.json({ error: "A valid allocation id is required." }, { status: 400 });
    }
    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const { error } = await admin
      .from("client_staff_allocations")
      .delete()
      .eq("id", id)
      .eq("organization_id", orgId);
    if (error) throw new Error(error.message);

    await logAudit({
      action: "client.staff.allocation_removed",
      entityType: "client_staff_allocations",
      entityId: id,
      actorId: auth.profile?.id ?? null,
      actorEmail: auth.profile?.email ?? null,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("admin client-allocations DELETE error", error);
    return NextResponse.json({ error: "Could not remove the allocation." }, { status: 500 });
  }
}
