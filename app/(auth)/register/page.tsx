import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { siteConfig } from "@/lib/site";
import { signUpAction } from "../auth-actions";
import { isSupabaseConfigured } from "@/lib/supabase/admin";

export const metadata = { title: "Create account" };

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const sp = await searchParams;
  const configured = isSupabaseConfigured();
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f3ee] px-6 py-16">
      <div className="w-full max-w-md rounded-[24px] border border-[#e6e0d8] bg-white p-8 shadow-sm">
        <Link href="/" className="inline-flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dfeae7] text-[13px] font-bold text-[#2f5d57]">BTL</div>
          <span className="font-display text-2xl text-[#243332]">{siteConfig.name}</span>
        </Link>
        <h1 className="mt-8 font-display text-4xl text-[#223332]">Create account</h1>
        <p className="mt-3 text-[15px] leading-7 text-[#667472]">Register for client or candidate access. Staff/admin roles are assigned by an administrator.</p>

        {!configured && <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">Supabase is not configured. Add env vars to enable registration.</div>}
        {sp.error && <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{sp.error}</div>}
        {sp.message && <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{sp.message}</div>}

        <form action={signUpAction} className="mt-8 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full name</Label>
            <Input id="fullName" name="fullName" required placeholder="Your full name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required placeholder="you@example.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Account type</Label>
            <select id="role" name="role" className="flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-4 py-2 text-sm text-[#2f3a38]">
              <option value="client">Client / Organisation</option>
              <option value="employee">Employee / Candidate</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" required minLength={8} placeholder="Minimum 8 characters" />
          </div>
          <Button type="submit" className="w-full" disabled={!configured}>Create account</Button>
        </form>

        <div className="mt-6 rounded-2xl border border-[#e6e0d8] bg-[#faf8f5] p-4 text-sm leading-7 text-[#556175]">
          <p className="font-medium text-[#243332]">Looking to register with Beryl instead?</p>
          <p className="mt-1">
            Clients can read the SOP and complete the{" "}
            <Link href="/clients/register" className="font-medium text-[#2f5d57] underline underline-offset-4">
              Client Registration Form
            </Link>
            . Staff and candidates can complete the{" "}
            <Link href="/staff/register" className="font-medium text-[#2f5d57] underline underline-offset-4">
              Staff Registration Form
            </Link>
            .
          </p>
        </div>

        <p className="mt-6 text-sm text-[#667472]">
          Already have an account? <Link href="/login" className="font-medium text-[#2f5d57] hover:underline">Sign in</Link>
        </p>
        <p className="mt-2 text-sm text-[#667472]">
          Beryl administrator? <Link href="/admin" className="font-medium text-[#2f5d57] hover:underline">Open the Admin Console</Link>
        </p>
      </div>
    </div>
  );
}
