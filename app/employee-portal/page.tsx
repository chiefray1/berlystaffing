import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { getSessionProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { EmployeePortalClient } from "@/components/portal/employee-portal-client";

export const metadata = { title: "Employee portal" };

export default async function Page() {
  const configured = isSupabaseConfigured();
  const profile = configured ? await getSessionProfile() : null;

  return (
    <div className="min-h-screen bg-[#f6f3ee]">
      <div className="border-b border-[#e6e0d8] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 py-4">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dfeae7] text-[12px] font-bold text-[#2f5d57]">BTL</div>
            <span className="font-display text-xl text-[#243332]">{siteConfig.name}</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/staff-portal" className="text-[#5f6d6a] hover:text-[#23413d]">Staff dashboard</Link>
            <Link href="/candidate-portal" className="text-[#5f6d6a] hover:text-[#23413d]">Candidate portal</Link>
            <Link href="/" className="text-[#5f6d6a] hover:text-[#23413d]">Home</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1100px] px-6 py-12">
        <p className="text-sm font-semibold tracking-[0.12em] text-[#70817d] uppercase">Beryl Platform</p>
        <h1 className="mt-3 font-display text-4xl text-[#223332]">Employee portal</h1>
        <p className="mt-4 max-w-2xl text-[16px] leading-8 text-[#667472]">View your employment details, documents, payslips, tasks, and request leave.</p>

        {profile && (
          <div className="mt-6 rounded-2xl border border-[#e6e0d8] bg-white p-5 text-sm text-[#5f6d6a]">
            Signed in as <span className="font-medium text-[#31403e]">{profile.fullName || profile.email}</span>
          </div>
        )}

        {!configured && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-900">
            Supabase authentication is not configured. Sign in is required to access employee records.
          </div>
        )}

        <div className="mt-8">
          {profile ? (
            <EmployeePortalClient email={profile.email} />
          ) : (
            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-8">
              <h2 className="text-lg font-semibold text-[#243332]">Sign in required</h2>
              <p className="mt-2 text-sm text-[#6a7a77]">Use the email address linked to your Beryl employee record to sign in.</p>
              <div className="mt-5 flex gap-3">
                <Button asChild><Link href="/login?next=/employee-portal">Sign in</Link></Button>
                <Button asChild variant="outline"><Link href="/contact">Contact Beryl</Link></Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
