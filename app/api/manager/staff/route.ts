import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { requireManagerApi } from "@/lib/auth/guards";
import { getOrgId } from "@/lib/services/store";
import { camelRow, isPlainId } from "@/lib/services/schema";
import { logAudit } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

const ASSIGNMENT_STATUSES = ["active", "on_duty", "off_duty", "on_leave", "completed"] as const;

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
    const managerId = auth.profile.id;

    const { data: assignmentRows, error: assignmentError } = await admin
      .from("manager_staff_assignments")
      .select("*")
      .eq("organization_id", orgId)
      .eq("manager_id", managerId)
      .order("created_at", { ascending: false });
    if (assignmentError) throw new Error(assignmentError.message);

    const assignments = (assignmentRows ?? []) as Record<string, unknown>[];
    const staffIds = Array.from(
      new Set(assignments.map((a) => String(a.staff_id || "")).filter(Boolean)),
    );

    let staffRows: Record<string, unknown>[] = [];
    if (staffIds.length) {
      const { data, error } = await admin
        .from("employees")
        .select("id,employee_code,full_name,email,phone,job_title,department,employment_type,work_location,status,hire_date")
        .eq("organization_id", orgId)
        .in("id", staffIds);
      if (error) throw new Error(error.message);
      staffRows = (data ?? []) as Record<string, unknown>[];
    }
    const staffMap = new Map(staffRows.map((s) => [String(s.id), camelRow(s)]));

    const { data: locationRows } = await admin
      .from("manager_staff_locations")
      .select("*")
      .eq("organization_id", orgId)
      .eq("manager_id", managerId)
      .order("recorded_at", { ascending: false })
      .limit(300);
    const locationByAssignment = new Map<string, Record<string, unknown>[]>();
    for (const loc of (locationRows ?? []) as Record<string, unknown>[]) {
      const key = String(loc.assignment_id || "");
      const list = locationByAssignment.get(key) ?? [];
      list.push(camelRow(loc));
      locationByAssignment.set(key, list);
    }

    return NextResponse.json({
      assignments: assignments.map((a) => ({
        ...camelRow(a),
        staff: staffMap.get(String(a.staff_id)) ?? null,
        locationHistory: (locationByAssignment.get(String(a.id)) ?? []).slice(0, 20),
      })),
    });
  } catch (error) {
    console.error("manager staff GET error", error);
    return NextResponse.json({ error: "Could not load your assigned staff." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireManagerApi();
  if (!auth.ok) return auth.response;
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Manager services are not configured on this deployment." }, { status: 503 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const id = String(body.id || "");
    if (!isPlainId(id)) return NextResponse.json({ error: "A valid assignment id is required." }, { status: 400 });

    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });
    const managerId = auth.profile.id;

    const { data: existing, error: findError } = await admin
      .from("manager_staff_assignments")
      .select("*")
      .eq("id", id)
      .eq("organization_id", orgId)
      .eq("manager_id", managerId)
      .maybeSingle();
    if (findError) throw new Error(findError.message);
    if (!existing) return NextResponse.json({ error: "Assignment not found." }, { status: 404 });

    const patch: Record<string, unknown> = {};
    if ("status" in body) {
      const status = String(body.status || "");
      if (!ASSIGNMENT_STATUSES.includes(status as (typeof ASSIGNMENT_STATUSES)[number])) {
        return NextResponse.json({ error: "Invalid staff status." }, { status: 400 });
      }
      patch.status = status;
    }
    if ("notes" in body) {
      const notes = String(body.notes ?? "").trim().slice(0, 2000);
      patch.notes = notes || null;
    }

    const hasLocationFields =
      "currentLocation" in body ||
      "currentLat" in body ||
      "currentLng" in body ||
      "accuracyM" in body;
    let nextLocationLabel: string | null = (existing.current_location as string | null) ?? null;
    let nextLat: number | null = (existing.current_lat as number | null) ?? null;
    let nextLng: number | null = (existing.current_lng as number | null) ?? null;
    let nextAccuracy: number | null = null;

    if (hasLocationFields) {
      if ("currentLocation" in body) {
        const label = String(body.currentLocation ?? "").trim().slice(0, 300);
        nextLocationLabel = label || null;
      }
      const rawLat = "currentLat" in body ? body.currentLat : existing.current_lat;
      const rawLng = "currentLng" in body ? body.currentLng : existing.current_lng;
      const pair = parseCoordPair(rawLat, rawLng);
      if (!pair.ok) return NextResponse.json({ error: pair.error }, { status: 400 });
      nextLat = pair.lat;
      nextLng = pair.lng;
      if ("accuracyM" in body && body.accuracyM !== null && body.accuracyM !== "") {
        const acc = Number(body.accuracyM);
        if (!Number.isFinite(acc) || acc < 0 || acc > 100000) {
          return NextResponse.json({ error: "Invalid location accuracy value." }, { status: 400 });
        }
        nextAccuracy = acc;
      }
      if (!nextLocationLabel && nextLat === null && nextLng === null) {
        return NextResponse.json(
          { error: "Enter a location description or capture latitude and longitude." },
          { status: 400 },
        );
      }
      const nowIso = new Date().toISOString();
      patch.current_location = nextLocationLabel;
      patch.current_lat = nextLat;
      patch.current_lng = nextLng;
      patch.location_updated_at = nowIso;
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "No changes were provided." }, { status: 400 });
    }

    const { data: updated, error: updateError } = await admin
      .from("manager_staff_assignments")
      .update(patch)
      .eq("id", id)
      .eq("organization_id", orgId)
      .eq("manager_id", managerId)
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
    if (!updated) return NextResponse.json({ error: "Assignment not found." }, { status: 404 });

    if (hasLocationFields) {
      const { error: locError } = await admin.from("manager_staff_locations").insert({
        organization_id: orgId,
        assignment_id: id,
        staff_id: existing.staff_id,
        manager_id: managerId,
        location_label: nextLocationLabel,
        latitude: nextLat,
        longitude: nextLng,
        accuracy_m: nextAccuracy,
        recorded_at: String(patch.location_updated_at),
      });
      if (locError) console.error("manager location history insert", locError.message);
    }

    await logAudit({
      action: "manager.staff.updated",
      entityType: "manager_staff_assignments",
      entityId: id,
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      details: { staffId: existing.staff_id, fields: Object.keys(patch) },
    });

    return NextResponse.json({ ok: true, assignment: camelRow(updated) });
  } catch (error) {
    console.error("manager staff PATCH error", error);
    return NextResponse.json({ error: "Could not update this staff assignment." }, { status: 500 });
  }
}
