import { cn } from "@/lib/utils";
export function Badge({ className, children }: { className?: string; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-md border border-[#d8dfe7] bg-[#e7effb] px-2.5 py-1 text-xs font-semibold text-[#0c2a6c]", className)}>{children}</span>;
}
