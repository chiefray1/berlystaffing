import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import type { AppRole } from "./roles";

export type SessionProfile = {
  id: string;
  email: string | null;
  fullName: string | null;
  roles: AppRole[];
};

export async function getServerUser() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

export async function getSessionProfile(): Promise<SessionProfile | null> {
  const user = await getServerUser();
  if (!user) return null;

  // Roles are stored in user_roles table (user_id, role). Fallback to user metadata role.
  let roles: AppRole[] = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
    if (data?.length) roles = data.map((r: { role: AppRole }) => r.role);
  } catch {
    // ignore and fallback
  }
  if (!roles.length) {
    const metaRole = (user.user_metadata?.role as AppRole | undefined) ?? undefined;
    if (metaRole) roles = [metaRole];
  }

  return {
    id: user.id,
    email: user.email ?? null,
    fullName: (user.user_metadata?.full_name as string | undefined) ?? null,
    roles,
  };
}

export function isAdminRole(roles: AppRole[]) {
  return roles.some((r) => ["super_admin", "admin", "recruitment_manager", "hr_manager", "recruitment_officer"].includes(r));
}

export function isManagerRole(roles: string[]) {
  return roles.includes("manager");
}
