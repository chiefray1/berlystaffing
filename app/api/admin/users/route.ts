import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { getOrgId } from "@/lib/services/store";
import { logAudit } from "@/lib/services/audit";
import { APP_ROLES, type AppRole } from "@/lib/auth/roles";

export const dynamic = "force-dynamic";

type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  is_active: boolean | null;
  created_at: string | null;
};

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "admin"]);
  if (!auth.ok) return auth.response;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ users: [], configured: false });
  }

  const admin = createAdminClient();
  const orgId = await getOrgId(admin);

  const { data: profiles, error } = await admin
    .from("profiles")
    .select("id,full_name,email,phone,is_active,created_at")
    .eq("organization_id", orgId)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const ids = (profiles ?? []).map((p) => p.id);
  const { data: roles } = ids.length
    ? await admin.from("user_roles").select("user_id,role").in("user_id", ids)
    : { data: [] as { user_id: string; role: string }[] };

  const roleMap = new Map<string, string[]>();
  for (const r of roles ?? []) {
    const list = roleMap.get(r.user_id) ?? [];
    list.push(r.role);
    roleMap.set(r.user_id, list);
  }

  const users = (profiles as ProfileRow[]).map((p) => ({
    id: p.id,
    fullName: p.full_name,
    email: p.email,
    phone: p.phone,
    isActive: p.is_active ?? true,
    createdAt: p.created_at,
    roles: roleMap.get(p.id) ?? [],
  }));

  return NextResponse.json({ users, configured: true });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(["super_admin", "admin"]);
  if (!auth.ok) return auth.response;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const fullName = String(body.fullName || "").trim();
  const role = String(body.role || "client") as AppRole;
  const password = String(body.password || "");

  if (!email) return NextResponse.json({ error: "Email is required." }, { status: 400 });
  if (!APP_ROLES.includes(role)) return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  if (password && password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });

  const admin = createAdminClient();
  const orgId = await getOrgId(admin);

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password: password || undefined,
    email_confirm: true,
    user_metadata: { full_name: fullName, role },
  });

  if (createError || !created.user) {
    return NextResponse.json({ error: createError?.message || "Could not create user." }, { status: 400 });
  }

  await admin.from("profiles").upsert({
    id: created.user.id,
    organization_id: orgId,
    full_name: fullName || null,
    email,
    is_active: true,
  });

  await admin.from("user_roles").upsert(
    { user_id: created.user.id, organization_id: orgId, role },
    { onConflict: "user_id,organization_id,role" },
  );

  await logAudit({
    action: "user.created",
    entityType: "users",
    entityId: created.user.id,
    actorId: auth.profile?.id ?? null,
    actorEmail: auth.profile?.email ?? null,
    details: { email, role },
  });

  return NextResponse.json({ ok: true, userId: created.user.id });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApi(["super_admin", "admin"]);
  if (!auth.ok) return auth.response;

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const userId = String(body.userId || "");
  if (!userId) return NextResponse.json({ error: "userId is required." }, { status: 400 });

  const admin = createAdminClient();
  const orgId = await getOrgId(admin);

  if (typeof body.role === "string" && body.role) {
    const role = body.role as AppRole;
    if (!APP_ROLES.includes(role)) return NextResponse.json({ error: "Invalid role." }, { status: 400 });

    if (body.mode === "remove") {
      await admin.from("user_roles").delete().eq("user_id", userId).eq("role", role);
    } else {
      await admin.from("user_roles").upsert(
        { user_id: userId, organization_id: orgId, role },
        { onConflict: "user_id,organization_id,role" },
      );
    }
  }

  if (typeof body.isActive === "boolean") {
    await admin.from("profiles").update({ is_active: body.isActive }).eq("id", userId);
    try {
      await admin.auth.admin.updateUserById(userId, { ban_duration: body.isActive ? "none" : "876000h" });
    } catch {
      // ban is best-effort (older GoTrue versions)
    }
  }

  await logAudit({
    action: "user.updated",
    entityType: "users",
    entityId: userId,
    actorId: auth.profile?.id ?? null,
    actorEmail: auth.profile?.email ?? null,
    details: { role: body.role ?? null, isActive: body.isActive ?? null },
  });

  return NextResponse.json({ ok: true });
}
