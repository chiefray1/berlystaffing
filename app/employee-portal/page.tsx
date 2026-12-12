import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";

export const metadata = { title: "Employee portal" };

export default function Page() {
  return (
    <div className="min-h-screen bg-[#f6f3ee]">
      <div className="border-b border-[#e6e0d8] bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dfeae7] text-[12px] font-bold text-[#2f5d57]">BTL</div>
            <span className="font-display text-xl text-[#243332]">{siteConfig.name}</span>
          </Link>
          <Link href="/" className="text-sm text-[#5f6d6a] hover:text-[#23413d]">Home</Link>
        </div>
      </div>
      <div className="mx-auto max-w-[900px] px-6 py-16">
        <p className="text-sm font-semibold tracking-[0.12em] text-[#70817d] uppercase">Beryl Platform</p>
        <h1 className="mt-3 font-display text-4xl text-[#223332]">Employee portal</h1>
        <p className="mt-4 max-w-2xl text-[16px] leading-8 text-[#667472]">Employees will be able to view employment information, documents, tasks, leave, and notifications here.</p>
        <div className="mt-8 rounded-2xl border border-[#e6e0d8] bg-white p-6 text-sm leading-7 text-[#5f6d6a]">
          This portal will be connected to secure authentication and role-based access in upcoming stages.
        </div>
        <div className="mt-8 flex gap-3">
          <Button asChild><Link href="/">Back to home</Link></Button>
          <Button asChild variant="outline"><Link href="/contact">Contact Beryl</Link></Button>
        </div>
      </div>
    </div>
  );
}
