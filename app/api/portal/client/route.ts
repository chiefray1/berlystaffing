import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { requirePortalRoleApi } from "@/lib/auth/guards";
import { getOrgId, makeRef } from "@/lib/services/store";
import { camelRow, isPlainId } from "@/lib/services/schema";
import { logAudit } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

const FEEDBACK_TYPES = ["feedback", "complaint"] as const;

type Row = Record<string, unknown>;

function asRows(value: unknown): Row[] {
  return Array.isArray(value) ? (value as Row[]) : [];
}

export async function GET() {
  const auth = await requirePortalRoleApi(["client"]);
  if (!auth.ok) return auth.response;
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Client portal services are not configured on this deployment." }, { status: 503 });
  }

  try {
    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });
    const clientUserId = auth.profile.id;

    const [allocationsRes, feedbackRes, requestsRes] = await Promise.all([
      admin
        .from("client_staff_allocations")
        .select("*")
        .eq("organization_id", orgId)
        .eq("client_user_id", clientUserId)
        .order("created_at", { ascending: false }),
      admin
        .from("client_feedback")
        .select("*")
        .eq("organization_id", orgId)
        .eq("client_user_id", clientUserId)
        .order("created_at", { ascending: false }),
      auth.profile.email
        ? admin
            .from("staffing_requests")
            .select("*")
            .eq("organization_id", orgId)
            .ilike("email", auth.profile.email)
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: [] as Row[], error: null }),
    ]);
    if (allocationsRes.error) throw new Error(allocationsRes.error.message);
    if (feedbackRes.error) throw new Error(feedbackRes.error.message);

    const allocations = asRows(allocationsRes.data);
    const feedback = asRows(feedbackRes.data);
    const requests = requestsRes.error ? [] : asRows(requestsRes.data);

    const employeeIds = new Set<string>();
    for (const a of allocations) if (a.employee_id) employeeIds.add(String(a.employee_id));
    for (const f of feedback) if (f.staff_id) employeeIds.add(String(f.staff_id));

    const employeeMap = new Map<string, Row>();
    if (employeeIds.size > 0) {
      const { data: employees } = await admin
        .from("employees")
        .select("id,full_name,email,phone,job_title,department,employee_code,employment_type,work_location,status,hire_date")
        .eq("organization_id", orgId)
        .in("id", Array.from(employeeIds));
      for (const emp of asRows(employees)) employeeMap.set(String(emp.id), emp);
    }

    const staffFor = (employeeId: unknown) =>
      employeeId ? employeeMap.get(String(employeeId)) ?? null : null;

    return NextResponse.json({
      configured: true,
      profile: {
        id: clientUserId,
        fullName: auth.profile.fullName,
        email: auth.profile.email,
      },
      allocations: allocations.map((a) => {
        const staff = staffFor(a.employee_id);
        return {
          ...camelRow(a),
          staffName: String(staff?.full_name || "Staff member"),
          staffJobTitle: String(staff?.job_title || ""),
          staffDepartment: String(staff?.department || ""),
          staffCode: String(staff?.employee_code || ""),
          staffPhone: String(staff?.phone || ""),
          staffEmail: String(staff?.email || ""),
          staffStatus: String(staff?.status || ""),
          staff: staff ? camelRow(staff) : null,
        };
      }),
      feedback: feedback.map((f) => {
        const staff = staffFor(f.staff_id);
        return {
          ...camelRow(f),
          staffName: staff ? String(staff.full_name || "Staff member") : null,
          staffJobTitle: staff ? String(staff.job_title || "") : null,
        };
      }),
      staffingRequests: requests.map(camelRow),
    });
  } catch (error) {
    console.error("client portal GET error", error);
    return NextResponse.json({ error: "Could not load your client dashboard." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requirePortalRoleApi(["client"]);
  if (!auth.ok) return auth.response;
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 400 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const feedbackType = String(body.feedbackType || "feedback").trim().toLowerCase();
    const subject = String(body.subject ?? "").trim();
    const message = String(body.message ?? "").trim();
    const staffIdRaw = String(body.staffId ?? "").trim();

    if (!FEEDBACK_TYPES.includes(feedbackType as (typeof FEEDBACK_TYPES)[number])) {
      return NextResponse.json({ error: "Choose feedback or complaint." }, { status: 400 });
    }
    if (subject.length < 3) {
      return NextResponse.json({ error: "Give your feedback a subject of at least 3 characters." }, { status: 400 });
    }
    if (subject.length > 160) {
      return NextResponse.json({ error: "Subject must be 160 characters or fewer." }, { status: 400 });
    }
    if (message.length < 5) {
      return NextResponse.json({ error: "Write a message of at least 5 characters." }, { status: 400 });
    }
    if (message.length > 4000) {
      return NextResponse.json({ error: "Message must be 4000 characters or fewer." }, { status: 400 });
    }

    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    if (!orgId) return NextResponse.json({ error: "Organisation not found." }, { status: 500 });
    const clientUserId = auth.profile.id;

    let staffId: string | null = null;
    if (staffIdRaw) {
      if (!isPlainId(staffIdRaw)) {
        return NextResponse.json({ error: "Invalid staff selection." }, { status: 400 });
      }
      const { data: allocation } = await admin
        .from("client_staff_allocations")
        .select("id")
        .eq("organization_id", orgId)
        .eq("client_user_id", clientUserId)
        .eq("employee_id", staffIdRaw)
        .limit(1)
        .maybeSingle();
      if (!allocation) {
        return NextResponse.json(
          { error: "You can only link feedback to staff allocated to you." },
          { status: 400 },
        );
      }
      staffId = staffIdRaw;
    }

    const reference = makeRef("CFB");
    const { data: created, error: insertError } = await admin
      .from("client_feedback")
      .insert({
        organization_id: orgId,
        client_user_id: clientUserId,
        staff_id: staffId,
        reference,
        feedback_type: feedbackType,
        subject,
        message,
        status: "submitted",
      })
      .select("*")
      .single();
    if (insertError) throw new Error(insertError.message);

    try {
      const clientName = auth.profile.fullName || auth.profile.email || "A client";
      await admin.from("notifications").insert({
        organization_id: orgId,
        title: feedbackType === "complaint" ? "New client complaint" : "New client feedback",
        message: `${clientName} submitted ${feedbackType === "complaint" ? "a complaint" : "feedback"}: "${subject}" (${reference}).`,
        type: "client_feedback",
        link: "/dashboard/client-feedback",
        status: "unread",
      });
    } catch {
      // notifications are non-critical
    }

    await logAudit({
      action: "client.feedback.submitted",
      entityType: "client_feedback",
      entityId: String(created.id),
      actorId: clientUserId,
      actorEmail: auth.profile.email,
      details: { reference, feedbackType, staffId },
    });

    return NextResponse.json({ ok: true, feedback: camelRow(created) }, { status: 201 });
  } catch (error) {
    console.error("client portal POST error", error);
    return NextResponse.json({ error: "Could not send your feedback right now." }, { status: 500 });
  }
}
