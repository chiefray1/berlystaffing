import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { getOrgId } from "@/lib/services/store";
import { camelRow, isPlainId } from "@/lib/services/schema";
import { logAudit } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

const ASSIGNMENT_STATUSES = ["active", "on_duty", "off_duty", "on_leave", "completed"] as const;
const ACTIVE_EXCLUDED = ["completed", "ended", "inactive"];

function parseCoordPair(
  latRaw: unknown,
  lngRaw: unknown,
): { ok: true; lat: number | null; lng: number | null } | { ok: false; error: string } {
  const hasLat = latRaw !== undefined && latRaw !== null && String(latRaw).trim() !== "";
  const hasLng = lngRaw !== undefined && lngRaw !== null && String(lngRaw).trim() !== "";
  if (!hasLat && !hasLng) return { ok: true, lat: null, lng: null };
  if (hasLat !== hasLng) return { ok: false, error: "Provide both latitude and longitude, or leave both blank." };
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    return { ok: false, error: "Latitude must be a number between -90 and 90." };
  }
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    return { ok: false, error: "Longitude must be a number between -180 and 180." };
  }
  return { ok: true, lat, lng };
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(["super_admin"]);
  if (!auth.ok) return auth.response;
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 400 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const managerId = String(body.managerId || "");
    const staffId = String(body.staffId || "");
    const assignedLocation = String(body.assignedLocation ?? "").trim().slice(0, 300);
    const notes = String(body.notes ?? "").trim().slice(0, 2000);

    if (!isPlainId(managerId)) {
      return NextResponse.json({ error: "Select a manager to assign the staff to." }, { status: 400 });
    }
    if (!isPlainId(staffId)) {
      return NextResponse.json({ error: "Select a staff member to assign." }, { status: 400 });
    }
    if (!assignedLocation) {
      return NextResponse.json({ error: "Enter the staff member's assigned location." }, { status: 400 });
    }
    const pair = parseCoordPair(body.assignedLat, body.assignedLng);
    if (!pair.ok) return NextResponse.json({ error: pair.error }, { status: 400 });

    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const { data: managerRole } = await admin
      .from("user_roles")
      .select("id")
      .eq("user_id", managerId)
      .eq("organization_id", orgId)
      .eq("role", "manager")
      .limit(1)
      .maybeSingle();
    if (!managerRole) {
      return NextResponse.json({ error: "The selected account is not a manager." }, { status: 400 });
    }

    const { data: employee } = await admin
      .from("employees")
      .select("id,full_name,job_title")
      .eq("id", staffId)
      .eq("organization_id", orgId)
      .maybeSingle();
    if (!employee) {
      return NextResponse.json({ error: "The selected staff member was not found." }, { status: 404 });
    }

    const { data: existingRows } = await admin
      .from("manager_staff_assignments")
      .select("id,status,manager_id")
      .eq("organization_id", orgId)
      .eq("staff_id", staffId);
    const existingActive = (existingRows ?? []).find(
      (row: { status?: string }) => !ACTIVE_EXCLUDED.includes(String(row.status || "active")),
    );
    if (existingActive) {
      return NextResponse.json(
        { error: "This staff member already has an active assignment. Complete or remove it first." },
        { status: 409 },
      );
    }

    const { data: created, error: insertError } = await admin
      .from("manager_staff_assignments")
      .insert({
        organization_id: orgId,
        manager_id: managerId,
        staff_id: staffId,
        assigned_location: assignedLocation,
        assigned_lat: pair.lat,
        assigned_lng: pair.lng,
        status: "active",
        notes: notes || null,
        assigned_by: auth.profile?.id ?? null,
      })
      .select("*")
      .single();
    if (insertError) {
      if (insertError.code === "23505") {
        return NextResponse.json(
          { error: "This staff member already has an active assignment." },
          { status: 409 },
        );
      }
      throw new Error(insertError.message);
    }

    try {
      await admin.from("notifications").insert({
        organization_id: orgId,
        user_id: managerId,
        title: "New staff assignment",
        message: `${employee.full_name}${employee.job_title ? ` (${employee.job_title})` : ""} has been assigned to you at ${assignedLocation}.`,
        type: "staff_assignment",
        link: "/managers",
        status: "unread",
      });
    } catch {
      // notifications are non-critical
    }

    await logAudit({
      action: "manager.staff.assigned",
      entityType: "manager_staff_assignments",
      entityId: String(created.id),
      actorId: auth.profile?.id ?? null,
      actorEmail: auth.profile?.email ?? null,
      details: { managerId, staffId, assignedLocation },
    });

    return NextResponse.json({ ok: true, assignment: camelRow(created) }, { status: 201 });
  } catch (error) {
    console.error("admin manager-assignments POST error", error);
    return NextResponse.json({ error: "Could not assign the staff member." }, { status: 500 });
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
      return NextResponse.json({ error: "A valid assignment id is required." }, { status: 400 });
    }

    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const { data: existing } = await admin
      .from("manager_staff_assignments")
      .select("*")
      .eq("id", id)
      .eq("organization_id", orgId)
      .maybeSingle();
    if (!existing) return NextResponse.json({ error: "Assignment not found." }, { status: 404 });

    const patch: Record<string, unknown> = {};
    if ("status" in body) {
      const status = String(body.status || "");
      if (!ASSIGNMENT_STATUSES.includes(status as (typeof ASSIGNMENT_STATUSES)[number])) {
        return NextResponse.json({ error: "Invalid assignment status." }, { status: 400 });
      }
      patch.status = status;
    }
    if ("notes" in body) {
      const notes = String(body.notes ?? "").trim().slice(0, 2000);
      patch.notes = notes || null;
    }
    if ("assignedLocation" in body) {
      const location = String(body.assignedLocation ?? "").trim().slice(0, 300);
      if (!location) {
        return NextResponse.json({ error: "Assigned location cannot be empty." }, { status: 400 });
      }
      patch.assigned_location = location;
    }
    if ("assignedLat" in body || "assignedLng" in body) {
      const pair = parseCoordPair(
        "assignedLat" in body ? body.assignedLat : existing.assigned_lat,
        "assignedLng" in body ? body.assignedLng : existing.assigned_lng,
      );
      if (!pair.ok) return NextResponse.json({ error: pair.error }, { status: 400 });
      patch.assigned_lat = pair.lat;
      patch.assigned_lng = pair.lng;
    }
    if ("currentLocation" in body || "currentLat" in body || "currentLng" in body) {
      if ("currentLocation" in body) {
        const label = String(body.currentLocation ?? "").trim().slice(0, 300);
        patch.current_location = label || null;
      }
      const pair = parseCoordPair(
        "currentLat" in body ? body.currentLat : existing.current_lat,
        "currentLng" in body ? body.currentLng : existing.current_lng,
      );
      if (!pair.ok) return NextResponse.json({ error: pair.error }, { status: 400 });
      if ("currentLat" in body || "currentLng" in body) {
        patch.current_lat = pair.lat;
        patch.current_lng = pair.lng;
        patch.location_updated_at = new Date().toISOString();
      }
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "No changes were provided." }, { status: 400 });
    }

    const { data: updated, error: updateError } = await admin
      .from("manager_staff_assignments")
      .update(patch)
      .eq("id", id)
      .eq("organization_id", orgId)
      .select("*")
      .maybeSingle();
    if (updateError) {
      if (updateError.code === "23505") {
        return NextResponse.json(
          { error: "This staff member already has another active assignment." },
          { status: 409 },
        );
      }
      throw new Error(updateError.message);
    }

    await logAudit({
      action: "manager.staff.updated",
      entityType: "manager_staff_assignments",
      entityId: id,
      actorId: auth.profile?.id ?? null,
      actorEmail: auth.profile?.email ?? null,
      details: { fields: Object.keys(patch) },
    });

    return NextResponse.json({ ok: true, assignment: camelRow(updated) });
  } catch (error) {
    console.error("admin manager-assignments PATCH error", error);
    return NextResponse.json({ error: "Could not update the assignment." }, { status: 500 });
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
      return NextResponse.json({ error: "A valid assignment id is required." }, { status: 400 });
    }
    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });

    const { error } = await admin
      .from("manager_staff_assignments")
      .delete()
      .eq("id", id)
      .eq("organization_id", orgId);
    if (error) throw new Error(error.message);

    await logAudit({
      action: "manager.staff.unassigned",
      entityType: "manager_staff_assignments",
      entityId: id,
      actorId: auth.profile?.id ?? null,
      actorEmail: auth.profile?.email ?? null,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("admin manager-assignments DELETE error", error);
    return NextResponse.json({ error: "Could not remove the assignment." }, { status: 500 });
  }
}
