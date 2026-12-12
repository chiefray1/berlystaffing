import { cn } from "@/lib/utils";
export function Badge({ className, children }: { className?: string; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-full border border-[#d7e2de] bg-[#f3f8f6] px-3 py-1 text-xs font-semibold text-[#3f5f59]", className)}>{children}</span>;
}
