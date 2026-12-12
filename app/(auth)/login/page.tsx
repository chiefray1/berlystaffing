import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";

export const metadata = { title: "Sign in" };

export default function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f3ee] px-6 py-16">
      <div className="w-full max-w-md rounded-[24px] border border-[#e6e0d8] bg-white p-8 shadow-sm">
        <Link href="/" className="inline-flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dfeae7] text-[13px] font-bold text-[#2f5d57]">BTL</div>
          <span className="font-display text-2xl text-[#243332]">{siteConfig.name}</span>
        </Link>
        <h1 className="mt-8 font-display text-4xl text-[#223332]">Sign in</h1>
        <p className="mt-3 text-[15px] leading-7 text-[#667472]">Secure access for Beryl administrators, staff, clients, and employees. Authentication will be enabled in Stage 4.</p>
        <div className="mt-8 rounded-2xl bg-[#f7f4ef] p-5 text-sm leading-7 text-[#5f6d6a]">
          This module is scheduled for <span className="font-semibold text-[#31403e]">Stage 4 — Authentication and user management</span>.
        </div>
        <div className="mt-8 flex gap-3">
          <Button asChild><Link href="/">Back to home</Link></Button>
          <Button asChild variant="outline"><Link href="/contact">Contact Beryl</Link></Button>
        </div>
      </div>
    </div>
  );
}
