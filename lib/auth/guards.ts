import { NextResponse } from "next/server";
import { isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/supabase/admin";
import { getSessionProfile, isAdminRole } from "./session";
import type { AppRole } from "./roles";
import { hasRole } from "./roles";

export async function requireAdminApi(allowed?: AppRole[]) {
  // Demo mode: allow when Supabase isn't configured so local development works.
  // Production should configure Supabase, which enables real auth enforcement.
  if (!isSupabaseConfigured()) {
    return { ok: true as const, profile: null, demo: true as const };
  }
  const profile = await getSessionProfile();
  if (!profile) {
    return { ok: false as const, response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  const allowedRoles = allowed ?? ["super_admin", "admin", "recruitment_manager", "hr_manager", "recruitment_officer"];
  if (!isAdminRole(profile.roles) || !hasRole(profile.roles, allowedRoles)) {
    return { ok: false as const, response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { ok: true as const, profile, demo: false as const };
}

/**
 * Manager portal APIs. Requires a signed-in user with the `manager` role
 * (managers are separate from the admin/staff roles and only see their own
 * assigned staff, locations and reports).
 */
export async function requireManagerApi() {
  if (!isSupabaseConfigured()) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Sign-in is required for the manager portal." },
        { status: 401 },
      ),
    };
  }
  const profile = await getSessionProfile();
  if (!profile) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (!profile.roles.includes("manager")) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }
  return { ok: true as const, profile, demo: false as const };
}

/** True when the service-role Supabase client needed by manager/admin APIs exists. */
export function adminApiUnavailable() {
  return !isSupabaseAdminConfigured();
}
