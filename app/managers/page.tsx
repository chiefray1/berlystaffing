import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { getSessionProfile, isAdminRole } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { ManagerPortalClient } from "@/components/portal/manager-portal-client";
import { LogOut } from "lucide-react";

export const metadata = { title: "Manager portal" };

export default async function Page() {
  const configured = isSupabaseConfigured();
  const profile = configured ? await getSessionProfile() : null;

  if (configured) {
    if (!profile) redirect("/login?next=/managers");
    if (!profile.roles.includes("manager")) {
      if (isAdminRole(profile.roles)) redirect("/dashboard");
      if (profile.roles.includes("client")) redirect("/client-portal");
      if (profile.roles.includes("employee")) redirect("/employee-portal");
      redirect("/");
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f3ee]">
      <div className="border-b border-[#e6e0d8] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 py-4">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dfeae7] text-[12px] font-bold text-[#2f5d57]">BTL</div>
            <div>
              <span className="block font-display text-xl leading-none text-[#243332]">{siteConfig.name}</span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7a8683]">Manager Portal</span>
            </div>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" className="text-[#5f6d6a] hover:text-[#23413d]">Home</Link>
            {profile && (
              <form action="/api/auth/signout" method="post">
                <Button type="submit" variant="outline" size="sm"><LogOut className="h-4 w-4" /> Sign out</Button>
              </form>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-6 py-10">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#70817d]">Field operations</p>
        <h1 className="mt-3 font-display text-4xl text-[#223332]">Manager dashboard</h1>
        <p className="mt-3 max-w-2xl text-[16px] leading-8 text-[#667472]">
          Manage the staff assigned to you, keep their assigned and current locations up to date, view them on the live map, and send reports directly to the superadmin.
        </p>

        {profile && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6e0d8] bg-white p-5 text-sm text-[#5f6d6a]">
            <span>
              Signed in as <span className="font-medium text-[#31403e]">{profile.fullName || profile.email}</span>
              <span className="ml-2 rounded-full bg-[#e7efed] px-2.5 py-0.5 text-xs font-semibold text-[#2f5d57]">Manager</span>
            </span>
            {isAdminRole(profile.roles) && (
              <Link href="/dashboard/managers" className="text-xs font-semibold text-[#2f5d57] hover:underline">Open admin console</Link>
            )}
          </div>
        )}

        {!configured && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-900">
            Supabase authentication is not configured. Sign in is required to access the manager portal.
          </div>
        )}

        <div className="mt-8">
          {profile ? (
            <ManagerPortalClient />
          ) : (
            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-8">
              <h2 className="text-lg font-semibold text-[#243332]">Manager sign-in required</h2>
              <p className="mt-2 max-w-xl text-sm leading-7 text-[#6a7a77]">
                Sign in with a manager account created by the superadmin to view your assigned staff and send reports.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button asChild><Link href="/login?next=/managers">Sign in</Link></Button>
                <Button asChild variant="outline"><Link href="/">Back to home</Link></Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
