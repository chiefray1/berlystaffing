import { type LucideIcon } from "lucide-react";

const tones: Record<string, string> = {
  default: "bg-[#edf4f2] text-[#4f7470]",
  green: "bg-[#e7f2ec] text-[#3f7a63]",
  blue: "bg-[#eaf0f6] text-[#4f6d8a]",
  gold: "bg-[#f6f0e4] text-[#8a6530]",
  red: "bg-[#f9ecec] text-[#a44f4f]",
};

export function StatCard({ label, value, icon: Icon, tone = "default" }: { label: string; value: number | string; icon: LucideIcon; tone?: "default" | "green" | "blue" | "gold" | "red" }) {
  return (
    <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[#6a7a77]">{label}</p>
          <p className="mt-2 font-display text-[2rem] leading-none text-[#223332]">{value}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone] || tones.default}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
