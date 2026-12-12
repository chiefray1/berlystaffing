"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/shell";

type AuditItem = { action: string; entity: string; detail?: string; ref?: string; at?: string };

export default function Page() {
  const [items, setItems] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { (async () => {
    try {
      // Show recent activities as audit trail in local mode
      const [enquiries, apps, reqs] = await Promise.all([
        fetch("/api/admin/contact_enquiries").then(r => r.json()).catch(() => ({ items: [] })),
        fetch("/api/admin/job_applications").then(r => r.json()).catch(() => ({ items: [] })),
        fetch("/api/admin/staffing_requests").then(r => r.json()).catch(() => ({ items: [] })),
      ]);
      const asArray = (v: unknown): Record<string, unknown>[] =>
        Array.isArray((v as { items?: unknown[] })?.items) ? ((v as { items: Record<string, unknown>[] }).items) : [];
      const combined: AuditItem[] = [
        ...asArray(enquiries).map((i) => ({ action: "Contact enquiry received", entity: "Enquiry", detail: String(i.subject || i.name || ""), ref: String(i.reference || ""), at: String(i.createdAt || i.created_at || "") })),
        ...asArray(apps).map((i) => ({ action: "Job application received/updated", entity: "Application", detail: String(i.full_name || i.fullName || "") + " - " + String(i.position || ""), ref: String(i.reference || ""), at: String(i.updatedAt || i.createdAt || i.created_at || "") })),
        ...asArray(reqs).map((i) => ({ action: "Staffing request received/updated", entity: "Staffing request", detail: String(i.full_name || i.fullName || "") + " - " + String(i.position_needed || i.position || ""), ref: String(i.reference || ""), at: String(i.updatedAt || i.createdAt || i.created_at || "") })),
      ].sort((a, b) => String(b.at || "").localeCompare(String(a.at || ""))).slice(0, 100);
      setItems(combined);
    } finally { setLoading(false); }
  })(); }, []);

  return (
    <DashboardShell title="Audit Logs" description="A trace of key business events and record activity. In production with Supabase, this is backed by the audit_logs table and database triggers.">
      <div className="overflow-hidden rounded-2xl border border-[#e6e0d8] bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[#f8f6f2] text-[#5f6d6a]">
              <tr><th className="px-4 py-3 font-semibold">Time</th><th className="px-4 py-3 font-semibold">Action</th><th className="px-4 py-3 font-semibold">Entity</th><th className="px-4 py-3 font-semibold">Detail</th><th className="px-4 py-3 font-semibold">Reference</th></tr>
            </thead>
            <tbody className="divide-y divide-[#eee8e0]">
              {loading ? <tr><td colSpan={5} className="px-4 py-10 text-center text-[#7a8683]">Loading...</td></tr>
              : items.length === 0 ? <tr><td colSpan={5} className="px-4 py-10 text-center text-[#7a8683]">No activity recorded yet. Actions like form submissions and record updates will appear here.</td></tr>
              : items.map((it, idx) => (
                <tr key={idx} className="hover:bg-[#fcfaf7]">
                  <td className="px-4 py-3 text-[#667472] whitespace-nowrap">{it.at ? new Date(it.at).toLocaleString() : "—"}</td>
                  <td className="px-4 py-3 text-[#2f3a38] font-medium">{it.action}</td>
                  <td className="px-4 py-3 text-[#667472]">{it.entity}</td>
                  <td className="px-4 py-3 text-[#667472]">{it.detail || "—"}</td>
                  <td className="px-4 py-3 text-[#667472] font-mono text-xs">{it.ref || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
