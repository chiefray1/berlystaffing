import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-1 items-center justify-center bg-[#fbf8f4] px-6 py-20">
      <div className="max-w-lg text-center">
        <p className="text-sm font-semibold tracking-[0.14em] text-[#70817d] uppercase">Page not found</p>
        <h1 className="mt-4 font-display text-5xl text-[#223332]">This page isn&rsquo;t here.</h1>
        <p className="mt-4 text-[16px] leading-8 text-[#667472]">The page you&rsquo;re looking for may have moved, or the link may be incorrect.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button asChild><Link href="/">Go home</Link></Button>
          <Button asChild variant="outline"><Link href="/contact">Contact Beryl</Link></Button>
        </div>
      </div>
    </div>
  );
}
