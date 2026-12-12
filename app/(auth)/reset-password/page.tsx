import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { siteConfig } from "@/lib/site";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const metadata = { title: "Set new password" };

async function updatePasswordAction(formData: FormData) {
  "use server";
  if (!isSupabaseConfigured()) redirect("/reset-password?error=" + encodeURIComponent("Supabase is not configured."));
  const password = String(formData.get("password") || "");
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect("/reset-password?error=" + encodeURIComponent(error.message));
  redirect("/login?message=" + encodeURIComponent("Password updated. Please sign in."));
}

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
        <h1 className="mt-8 font-display text-4xl text-[#223332]">Set new password</h1>
        <p className="mt-3 text-[15px] leading-7 text-[#667472]">Choose a new password for your account.</p>

        {!configured && <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">Supabase is not configured.</div>}
        {sp.error && <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{sp.error}</div>}
        {sp.message && <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{sp.message}</div>}

        <form action={updatePasswordAction} className="mt-8 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="password">New password</Label>
            <Input id="password" name="password" type="password" required minLength={8} placeholder="Minimum 8 characters" />
          </div>
          <Button type="submit" className="w-full" disabled={!configured}>Update password</Button>
        </form>
        <p className="mt-6 text-sm text-[#667472]"><Link href="/login" className="font-medium text-[#2f5d57] hover:underline">Back to sign in</Link></p>
      </div>
    </div>
  );
}
