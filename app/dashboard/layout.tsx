import { redirect } from "next/navigation";
import { getSessionProfile, isAdminRole } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { DashboardSessionProvider } from "@/components/dashboard/session-provider";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await getSessionProfile();

  // Server-side guard (in addition to middleware): deny non-staff access when
  // Supabase authentication is active. Demo/local mode stays open.
  if (isSupabaseConfigured()) {
    if (!profile) redirect("/login?next=/dashboard");
    if (!isAdminRole(profile.roles)) {
      if (profile.roles.includes("manager")) redirect("/managers");
      if (profile.roles.includes("client")) redirect("/client-portal");
      if (profile.roles.includes("employee")) redirect("/employee-portal");
      redirect("/");
    }
  }

  return <DashboardSessionProvider user={profile}>{children}</DashboardSessionProvider>;
}
