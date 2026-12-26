import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { getSessionProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { StaffPortalClient } from "@/components/portal/staff-portal-client";

export const metadata = { title: "Staff dashboard" };

export default async function Page() {
  const configured = isSupabaseConfigured();
  const profile = configured ? await getSessionProfile() : null;

  return (
    <div className="min-h-screen bg-[#f6f3ee]">
      <div className="border-b border-[#e6e0d8] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 py-4">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dfeae7] text-[12px] font-bold text-[#2f5d57]">BTL</div>
            <div>
              <span className="block font-display text-xl leading-none text-[#243332]">{siteConfig.name}</span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7a8683]">Staff Dashboard</span>
            </div>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/employee-portal" className="text-[#5f6d6a] hover:text-[#23413d]">Employee portal</Link>
            <Link href="/" className="text-[#5f6d6a] hover:text-[#23413d]">Home</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-6 py-10">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#70817d]">Beryl Platform</p>
        <h1 className="mt-3 font-display text-4xl text-[#223332]">Staff dashboard</h1>
        <p className="mt-4 max-w-2xl text-[16px] leading-8 text-[#667472]">
          Clock in when you resume work and clock out when you leave each day. Review your resumption times, leaving
          times and hours worked, and keep track of your attendance history.
        </p>

        {profile && (
          <div className="mt-6 rounded-2xl border border-[#e6e0d8] bg-white p-5 text-sm text-[#5f6d6a]">
            Signed in as <span className="font-medium text-[#31403e]">{profile.fullName || profile.email}</span>
            <span className="ml-2 rounded-full bg-[#e7efed] px-2.5 py-0.5 text-xs font-semibold text-[#2f5d57]">Staff</span>
          </div>
        )}

        {!configured && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-900">
            Supabase authentication is not configured. Sign in is required to access the staff dashboard.
          </div>
        )}

        <div className="mt-8">
          {profile ? (
            <StaffPortalClient profileName={profile.fullName || profile.email} />
          ) : (
            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-8">
              <h2 className="text-lg font-semibold text-[#243332]">Sign in required</h2>
              <p className="mt-2 text-sm leading-7 text-[#6a7a77]">
                Sign in with your staff account to clock in and clock out each day.
              </p>
              <div className="mt-5 flex gap-3">
                <Button asChild><Link href="/login?next=/staff-portal">Sign in</Link></Button>
                <Button asChild variant="outline"><Link href="/contact">Contact Beryl</Link></Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
