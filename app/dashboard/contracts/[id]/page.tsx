import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrintButton } from "@/components/dashboard/print-button";
import { findRecord, getSettings } from "@/lib/services/store";

export const metadata = { title: "Contract" };
export const dynamic = "force-dynamic";

function text(value: unknown) {
  return value == null || value === "" ? "—" : String(value);
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [record, settings] = await Promise.all([findRecord("employee_contracts", id), getSettings()]);
  if (!record) notFound();

  const company = settings.companyName || "Beryl Technology Ltd.";
  const template = settings.contractTemplate || "Standard Beryl employment contract template (configure in production).";
  const body = String(record.notes || template);

  return (
    <div className="min-h-screen bg-[#f5f2ed] px-4 py-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-3xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/contracts"><ArrowLeft className="h-4 w-4" /> Back to contracts</Link>
          </Button>
          <PrintButton label="Print contract / Save as PDF" />
        </div>

        <article className="rounded-2xl border border-[#e6e0d8] bg-white p-9 shadow-sm print:rounded-none print:border-0 print:shadow-none">
          <header className="border-b border-[#e6e0d8] pb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dfeae7] text-[13px] font-bold text-[#2f5d57]">BTL</div>
              <div>
                <p className="font-display text-xl text-[#223332]">{company}</p>
                <p className="text-xs text-[#7a8683]">{settings.phone || "0903 390 5066"} · {settings.email || "beryldomestics@gmail.com"}</p>
              </div>
            </div>
            <h1 className="mt-6 font-display text-3xl text-[#223332]">{text(record.contractType || "Employment contract")}</h1>
            <p className="mt-2 text-sm text-[#7a8683]">Status: {text(record.status)} · Reference: {text(record.id).slice(0, 8).toUpperCase()}</p>
          </header>

          <section className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wide text-[#8a9693]">Employee / party</p>
              <p className="mt-1 font-medium text-[#2f3a38]">{text(record.employeeName ?? record.employee_name)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-[#8a9693]">Salary / value</p>
              <p className="mt-1 font-medium text-[#2f3a38]">{record.salary ? `NGN ${Number(record.salary).toLocaleString("en-NG")}` : "—"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-[#8a9693]">Start date</p>
              <p className="mt-1 font-medium text-[#2f3a38]">{text(record.startDate ?? record.start_date)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-[#8a9693]">End date</p>
              <p className="mt-1 font-medium text-[#2f3a38]">{text(record.endDate ?? record.end_date)}</p>
            </div>
          </section>

          <section className="mt-8">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[#8a9693]">Terms</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#46524f]">{body}</p>
          </section>

          <section className="mt-10 grid gap-10 sm:grid-cols-2">
            <div>
              <div className="h-10 border-b border-[#cfc7bd]" />
              <p className="mt-2 text-xs text-[#7a8683]">For {company}</p>
            </div>
            <div>
              <div className="h-10 border-b border-[#cfc7bd]" />
              <p className="mt-2 text-xs text-[#7a8683]">For {text(record.employeeName ?? record.employee_name)}</p>
            </div>
          </section>

          <footer className="mt-8 border-t border-[#e6e0d8] pt-4 text-xs leading-6 text-[#8a9693]">
            Generated from Beryl&rsquo;s contract register. Review and sign before use; this document is not legal advice.
          </footer>
        </article>
      </div>
    </div>
  );
}
