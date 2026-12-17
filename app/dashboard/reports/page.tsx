"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { StatCard } from "@/components/dashboard/stat-card";
import { Users, Briefcase, Building2, CalendarClock, UserCheck, FileText, Clock3, Download, FileSignature, UserPlus, Inbox, Send } from "lucide-react";
import { Button } from "@/components/ui/button";

type Stats = { totals?: Record<string, number>; [k: string]: unknown };

function downloadCSV(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escape = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => escape(r[h])).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export default function Page() {
  const [stats, setStats] = useState<Stats>({});
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);

  useEffect(() => { (async () => {
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      const data = await res.json();
      setStats((data || {}) as Record<string, unknown> as unknown as Stats);
    } finally { setLoading(false); }
  })(); }, []);

  async function exportCollection(collection: string, filename: string) {
    setExporting(collection);
    try {
      const res = await fetch(`/api/admin/${collection}`, { cache: "no-store" });
      const data = await res.json();
      downloadCSV(filename, data.items || []);
    } finally { setExporting(null); }
  }

  const t = (stats.totals || {}) as Record<string, number>;
  const cards = [
    { label: "Total Applications", value: t.applications ?? 0, icon: FileText },
    { label: "New Applications", value: t.newApplications ?? 0, icon: FileText, tone: "blue" as const },
    { label: "Active Requests", value: t.activeRequests ?? 0, icon: Briefcase, tone: "green" as const },
    { label: "Total Clients", value: t.clients ?? 0, icon: Building2 },
    { label: "Pending Requests", value: t.pendingRequests ?? 0, icon: Clock3, tone: "gold" as const },
    { label: "Active Employees", value: t.activeEmployees ?? 0, icon: UserCheck, tone: "green" as const },
    { label: "Interviews Scheduled", value: t.interviewsScheduled ?? 0, icon: CalendarClock, tone: "blue" as const },
    { label: "Candidates", value: t.candidates ?? 0, icon: Users },
    { label: "Client Registrations", value: t.clientRegistrations ?? 0, icon: FileSignature, tone: "green" as const },
    { label: "Staff Registrations", value: t.staffRegistrations ?? 0, icon: UserPlus, tone: "blue" as const },
    { label: "Contact Enquiries", value: t.enquiries ?? 0, icon: Inbox },
    { label: "Deployment Letters", value: t.deploymentLetters ?? 0, icon: Send, tone: "blue" as const },
    { label: "Letters Sent", value: t.deploymentLettersSent ?? 0, icon: Send, tone: "green" as const },
  ];

  const exports = [
    { label: "Job Applications", collection: "job_applications", file: "beryl-job-applications.csv" },
    { label: "Candidates", collection: "candidates", file: "beryl-candidates.csv" },
    { label: "Clients", collection: "clients", file: "beryl-clients.csv" },
    { label: "Client Registrations", collection: "client_registrations", file: "beryl-client-registrations.csv" },
    { label: "Staff Registrations", collection: "staff_registrations", file: "beryl-staff-registrations.csv" },
    { label: "Staffing Requests", collection: "staffing_requests", file: "beryl-staffing-requests.csv" },
    { label: "Employees", collection: "employees", file: "beryl-employees.csv" },
    { label: "Leave Requests", collection: "leave_requests", file: "beryl-leave-requests.csv" },
    { label: "Payroll Records", collection: "payroll_records", file: "beryl-payroll-records.csv" },
    { label: "Interviews", collection: "interviews", file: "beryl-interviews.csv" },
    { label: "Placements / Deployments", collection: "placements", file: "beryl-placements.csv" },
    { label: "Contact Enquiries", collection: "contact_enquiries", file: "beryl-contact-enquiries.csv" },
  ];

  return (
    <DashboardShell title="Reports & Analytics" description="Operational overview and data exports for recruitment, staffing, HR, and client activity.">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((c) => <StatCard key={c.label} label={c.label} value={loading ? "—" : c.value} icon={c.icon} tone={c.tone} />)}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <h2 className="font-display text-2xl text-[#223332]">Module summary</h2>
            <p className="mt-1 text-sm text-[#6a7a77]">Live counts from the platform data store.</p>
            <div className="mt-5 divide-y divide-[#eee8e0]">
              {[
                ["Job applications", t.applications ?? 0],
                ["New applications", t.newApplications ?? 0],
                ["Candidates", t.candidates ?? 0],
                ["Clients", t.clients ?? 0],
                ["Client registrations", t.clientRegistrations ?? 0],
                ["New client registrations", t.newClientRegistrations ?? 0],
                ["Staff registrations", t.staffRegistrations ?? 0],
                ["New staff registrations", t.newStaffRegistrations ?? 0],
                ["Active requests", t.activeRequests ?? 0],
                ["Pending requests", t.pendingRequests ?? 0],
                ["Employees", t.employees ?? 0],
                ["Active employees", t.activeEmployees ?? 0],
                ["Interviews scheduled", t.interviewsScheduled ?? 0],
                ["Active deployments", t.deployments ?? 0],
                ["On leave", t.onLeave ?? 0],
                ["Contact enquiries", t.enquiries ?? 0],
                ["Deployment letters / packs", t.deploymentLetters ?? 0],
                ["Deployment packs sent", t.deploymentLettersSent ?? 0],
                ["Deployment packs draft / ready", t.deploymentLettersPending ?? 0],
                ["Overdue tasks", t.tasksOverdue ?? 0],
              ].map(([label, value]) => (
                <div key={String(label)} className="flex items-center justify-between py-3 text-sm">
                  <span className="text-[#556564]">{label}</span>
                  <span className="font-semibold text-[#243332]">{loading ? "—" : value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <h2 className="font-display text-2xl text-[#223332]">Export data</h2>
            <p className="mt-1 text-sm text-[#6a7a77]">Download CSV exports for reporting and offline review.</p>
            <div className="mt-5 space-y-3">
              {exports.map((ex) => (
                <div key={ex.collection} className="flex items-center justify-between gap-3 rounded-xl border border-[#ece7df] px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-[#31403e]">{ex.label}</p>
                    <p className="text-xs text-[#7a8683]">{ex.file}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => exportCollection(ex.collection, ex.file)} disabled={exporting === ex.collection}>
                    <Download className="h-4 w-4" /> {exporting === ex.collection ? "Exporting..." : "CSV"}
                  </Button>
                </div>
              ))}
            </div>
            <p className="mt-5 text-xs leading-6 text-[#7a8683]">PDF report generation can be added via a server-side PDF service when configured. CSV exports work with the current data store.</p>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
