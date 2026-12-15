import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { siteConfig } from "@/lib/site";
import { signInAction } from "../auth-actions";
import { isSupabaseConfigured } from "@/lib/supabase/admin";

export const metadata = { title: "Sign in" };

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; message?: string; next?: string }> }) {
  const sp = await searchParams;
  const configured = isSupabaseConfigured();
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f3ee] px-6 py-16">
      <div className="w-full max-w-md rounded-[24px] border border-[#e6e0d8] bg-white p-8 shadow-sm">
        <Link href="/" className="inline-flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dfeae7] text-[13px] font-bold text-[#2f5d57]">BTL</div>
          <span className="font-display text-2xl text-[#243332]">{siteConfig.name}</span>
        </Link>
        <h1 className="mt-8 font-display text-4xl text-[#223332]">Sign in</h1>
        <p className="mt-3 text-[15px] leading-7 text-[#667472]">Secure access for Beryl administrators, staff, clients, and employees.</p>

        {!configured && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">
            Supabase authentication is not configured. The dashboard remains accessible in local demo mode. Add Supabase env vars to enable secure sign-in.
          </div>
        )}
        {sp.error && <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{sp.error}</div>}
        {sp.message && <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{sp.message}</div>}

        <form action={signInAction} className="mt-8 space-y-5">
          <input type="hidden" name="next" value={sp.next || "/dashboard"} />
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required placeholder="you@example.com" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="password">Password</Label>
              <Link href="/forgot-password" className="text-sm text-[#2f5d57] hover:underline">Forgot password?</Link>
            </div>
            <Input id="password" name="password" type="password" required placeholder="Enter your password" />
          </div>
          <Button type="submit" className="w-full" disabled={!configured}>Sign in</Button>
        </form>

        <p className="mt-6 text-sm text-[#667472]">
          Need an account? <Link href="/register" className="font-medium text-[#2f5d57] hover:underline">Create one</Link>
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="outline"><Link href="/">Back to home</Link></Button>
          <Button asChild variant="ghost"><Link href="/admin">Admin Console</Link></Button>
          {!configured && <Button asChild variant="ghost"><Link href="/dashboard">Open dashboard (demo)</Link></Button>}
        </div>
      </div>
    </div>
  );
}
