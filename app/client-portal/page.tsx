import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { getSessionProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { ClientPortalLookup } from "@/components/portal/client-portal-lookup";
import { ClientPortalClient } from "@/components/portal/client-portal-client";

export const metadata = { title: "Client portal" };
export const dynamic = "force-dynamic";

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
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7a8683]">Client Dashboard</span>
            </div>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/staffing-request" className="text-[#5f6d6a] hover:text-[#23413d]">Request staff</Link>
            <Link href="/" className="text-[#5f6d6a] hover:text-[#23413d]">Home</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-6 py-12">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#70817d]">Beryl Platform</p>
        <h1 className="mt-3 font-display text-4xl text-[#223332]">Client dashboard</h1>
        <p className="mt-4 max-w-2xl text-[16px] leading-8 text-[#667472]">
          Manage the staff allocated to you, send feedback or complaints directly to the superadmin, and track your
          staffing requests.
        </p>

        {!configured && (
          <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-900">
            Supabase auth is not configured, so this portal is running in demo lookup mode. Enter the email used on a
            staffing request to view matching requests.
          </div>
        )}

        {profile && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6e0d8] bg-white p-5 text-sm text-[#5f6d6a]">
            <span>
              Signed in as <span className="font-medium text-[#31403e]">{profile.fullName || profile.email}</span>
              <span className="ml-2 rounded-full bg-[#e7efed] px-2.5 py-0.5 text-xs font-semibold text-[#2f5d57]">Client</span>
            </span>
          </div>
        )}

        <div className="mt-8">
          {configured && profile ? (
            <ClientPortalClient />
          ) : configured ? (
            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-8">
              <h2 className="text-lg font-semibold text-[#243332]">Sign in required</h2>
              <p className="mt-2 text-sm leading-7 text-[#6a7a77]">
                Sign in with your client account to view your allocated staff and send feedback to the superadmin.
              </p>
              <div className="mt-5 flex gap-3">
                <Button asChild><Link href="/login?next=/client-portal">Sign in</Link></Button>
                <Button asChild variant="outline"><Link href="/contact">Contact Beryl</Link></Button>
              </div>
            </div>
          ) : (
            <ClientPortalLookup />
          )}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild><Link href="/staffing-request">Submit a staffing request</Link></Button>
          <Button asChild variant="outline"><Link href="/contact">Contact Beryl</Link></Button>
        </div>
      </div>
    </div>
  );
}
