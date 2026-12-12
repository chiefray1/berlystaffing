import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { getSessionProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import { ClientPortalLookup } from "@/components/portal/client-portal-lookup";
import { listRecords } from "@/lib/services/store";

export const metadata = { title: "Client portal" };

export default async function Page() {
  const configured = isSupabaseConfigured();
  const profile = configured ? await getSessionProfile() : null;
  const items = profile?.email
    ? (await listRecords("staffing_requests")).filter((r) => String(r.email || "").toLowerCase() === profile.email!.toLowerCase())
    : [];

  return (
    <div className="min-h-screen bg-[#f6f3ee]">
      <div className="border-b border-[#e6e0d8] bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dfeae7] text-[12px] font-bold text-[#2f5d57]">BTL</div>
            <span className="font-display text-xl text-[#243332]">{siteConfig.name}</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/jobs#request-staff" className="text-[#5f6d6a] hover:text-[#23413d]">Request staff</Link>
            <Link href="/" className="text-[#5f6d6a] hover:text-[#23413d]">Home</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1100px] px-6 py-12">
        <p className="text-sm font-semibold tracking-[0.12em] text-[#70817d] uppercase">Beryl Platform</p>
        <h1 className="mt-3 font-display text-4xl text-[#223332]">Client portal</h1>
        <p className="mt-4 max-w-2xl text-[16px] leading-8 text-[#667472]">Track staffing requests, review progress, and stay connected with Beryl.</p>

        {!configured && (
          <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-900">
            Supabase auth is not configured, so this portal is running in demo lookup mode. Enter the email used on a staffing request to view matching requests.
          </div>
        )}

        {profile && (
          <div className="mt-6 rounded-2xl border border-[#e6e0d8] bg-white p-5 text-sm text-[#5f6d6a]">
            Signed in as <span className="font-medium text-[#31403e]">{profile.fullName || profile.email}</span>
          </div>
        )}

        <div className="mt-8">
          {configured && profile ? (
            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#243332]">Your staffing requests</h2>
              <p className="mt-1 text-sm text-[#6a7a77]">Requests submitted with your account email.</p>
              <div className="mt-5 space-y-3">
                {items.length === 0 ? (
                  <p className="py-6 text-sm text-[#7a8683]">No staffing requests found for your account yet.</p>
                ) : items.map((r) => (
                  <div key={String(r.id || r.reference)} className="flex items-center justify-between gap-4 rounded-xl border border-[#eee8e0] px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#2f3a38]">{String(r.position_needed || r.position || "Staffing request")}</p>
                      <p className="truncate text-xs text-[#7a8683]">{String(r.full_name || r.fullName || "")} · {String(r.reference || "")}</p>
                    </div>
                    <StatusPill value={String(r.status || "request_received")} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <ClientPortalLookup />
          )}
        </div>

        <div className="mt-8 flex gap-3">
          <Button asChild><Link href="/jobs#request-staff">Submit a staffing request</Link></Button>
          <Button asChild variant="outline"><Link href="/contact">Contact Beryl</Link></Button>
        </div>
      </div>
    </div>
  );
}
