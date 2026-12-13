import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrintButton } from "@/components/dashboard/print-button";
import { findRecord, getSettings } from "@/lib/services/store";

export const metadata = { title: "Payslip" };
export const dynamic = "force-dynamic";

function text(value: unknown) {
  return value == null || value === "" ? "—" : String(value);
}

function money(value: unknown, currency: string) {
  const n = Number(value);
  if (!Number.isFinite(n)) return `${currency} —`;
  return `${currency} ${n.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [record, settings] = await Promise.all([findRecord("payroll_records", id), getSettings()]);
  if (!record) notFound();

  const currency = String(record.currency || settings.currency || "NGN");
  const gross = Number(record.grossPay ?? record.gross_pay ?? 0);
  const deductions = Number(record.deductions ?? 0);
  const net = Number(record.netPay ?? record.net_pay ?? gross - deductions);
  const company = settings.companyName || "Beryl Technology Ltd.";
  const phone = settings.phone || "0903 390 5066";
  const email = settings.email || "beryldomestics@gmail.com";

  return (
    <div className="min-h-screen bg-[#f5f2ed] px-4 py-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-3xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/payroll"><ArrowLeft className="h-4 w-4" /> Back to payroll</Link>
          </Button>
          <PrintButton label="Print payslip / Save as PDF" />
        </div>

        <article className="rounded-2xl border border-[#e6e0d8] bg-white p-8 shadow-sm print:rounded-none print:border-0 print:shadow-none">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e6e0d8] pb-6">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dfeae7] text-[13px] font-bold text-[#2f5d57]">BTL</div>
                <div>
                  <p className="font-display text-xl text-[#223332]">{company}</p>
                  <p className="text-xs text-[#7a8683]">{settings.tagline || "Human capital development"}</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-[#7a8683]">{phone} · {email}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8a9693]">Payslip</p>
              <p className="mt-1 font-display text-2xl text-[#223332]">{text(record.period)}</p>
              <p className="text-xs text-[#7a8683]">Status: {text(record.status)}</p>
            </div>
          </header>

          <section className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wide text-[#8a9693]">Employee</p>
              <p className="mt-1 font-medium text-[#2f3a38]">{text(record.employeeName ?? record.employee_name)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-[#8a9693]">Currency</p>
              <p className="mt-1 font-medium text-[#2f3a38]">{currency}</p>
            </div>
          </section>

          <section className="mt-8 overflow-hidden rounded-xl border border-[#eee8e0]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f8f6f2] text-[#5f6d6a]">
                <tr>
                  <th className="px-4 py-3 font-medium">Description</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee8e0]">
                <tr>
                  <td className="px-4 py-3 text-[#31403e]">Gross pay</td>
                  <td className="px-4 py-3 text-right text-[#31403e]">{money(gross, currency)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-[#31403e]">Deductions</td>
                  <td className="px-4 py-3 text-right text-[#31403e]">− {money(deductions, currency)}</td>
                </tr>
                <tr className="bg-[#f8f6f2]">
                  <td className="px-4 py-3 font-semibold text-[#243332]">Net pay</td>
                  <td className="px-4 py-3 text-right font-semibold text-[#243332]">{money(net, currency)}</td>
                </tr>
              </tbody>
            </table>
          </section>

          {record.notes ? (
            <section className="mt-6 rounded-xl bg-[#faf8f5] p-4 text-sm leading-6 text-[#5f6d6a]">
              <p className="text-xs uppercase tracking-wide text-[#8a9693]">Notes</p>
              <p className="mt-1 whitespace-pre-line">{text(record.notes)}</p>
            </section>
          ) : null}

          <footer className="mt-8 border-t border-[#e6e0d8] pt-4 text-xs leading-6 text-[#8a9693]">
            This payslip is generated from Beryl&rsquo;s payroll records and is valid without a signature. Contact {email} with any questions.
          </footer>
        </article>
      </div>
    </div>
  );
}
