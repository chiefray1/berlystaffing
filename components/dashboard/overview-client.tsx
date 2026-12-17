"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "./shell";
import { StatusPill } from "./admin-collection-page";
import { Users, FileText, Briefcase, UserCheck, Building2, CalendarClock, TrendingUp, Clock3, AlertCircle, ArrowRight, Wallet, FileSignature, UserPlus, Inbox, Send } from "lucide-react";

type RecordItem = Record<string, unknown>;
type Stats = {
  totals?: Record<string, number>;
  appsByMonth?: { name: string; value: number }[];
  requestsByMonth?: { name: string; value: number }[];
  recentApplications?: RecordItem[];
  recentRequests?: RecordItem[];
};

function StatCard({ label, value, icon: Icon, hint, href }: { label: string; value: number | string; icon: React.ComponentType<{ className?: string }>; hint?: string; href?: string }) {
  const inner = (
    <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5 transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[#6a7a77]">{label}</p>
          <p className="mt-2 font-display text-[2rem] leading-none text-[#223332]">{value}</p>
          {hint && <p className="mt-2 text-xs text-[#7f8b88]">{hint}</p>}
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf4f2] text-[#4f7470]">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function MiniBarChart({ data, color = "#5f8f86" }: { data: { name: string; value: number }[]; color?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex items-end gap-3 h-44">
      {data.map((d) => (
        <div key={d.name} className="flex flex-1 flex-col items-center gap-2">
          <div className="flex h-36 w-full items-end justify-center rounded-md bg-[#f6f3ee] px-1">
            <div className="w-full max-w-[28px] rounded-t-md" style={{ height: `${Math.max(4, (d.value / max) * 100)}%`, background: color }} />
          </div>
          <span className="text-[11px] text-[#7a8683]">{d.name}</span>
        </div>
      ))}
    </div>
  );
}

export function OverviewClient() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/stats", { cache: "no-store" });
        const data = await res.json();
        setStats(data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const t = stats?.totals || {};

  return (
    <DashboardShell
      title="Overview"
      description="A live snapshot of recruitment, staffing, and workforce activity across Beryl Technology Ltd."
      actions={<Link href="/jobs" className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#d6d0c8] bg-white px-4 py-2 text-sm font-medium text-[#3f5f59] hover:bg-[#f8f6f2]">View public site <ArrowRight className="h-4 w-4" /></Link>}
    >
      {loading ? (
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-10 text-center text-[#7a8683]">Loading dashboard...</div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total candidates" value={t.candidates ?? 0} icon={Users} href="/dashboard/candidates" hint="In candidate database" />
            <StatCard label="New applications" value={t.newApplications ?? 0} icon={FileText} href="/dashboard/recruitment" hint="Awaiting review" />
            <StatCard label="Interviews scheduled" value={t.interviewsScheduled ?? 0} icon={CalendarClock} href="/dashboard/interviews" hint="Upcoming interviews" />
            <StatCard label="Active employees" value={t.activeEmployees ?? 0} icon={UserCheck} href="/dashboard/employees" hint="Currently active" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Client staffing requests" value={t.activeRequests ?? 0} icon={Briefcase} href="/dashboard/staffing-requests" hint={`${t.pendingRequests ?? 0} pending review`} />
            <StatCard label="Total clients" value={t.clients ?? 0} icon={Building2} href="/dashboard/clients" hint="Households & organisations" />
            <StatCard label="Active deployments" value={t.deployments ?? 0} icon={TrendingUp} href="/dashboard/deployments" hint="Current placements" />
            <StatCard label="Overdue tasks" value={t.tasksOverdue ?? 0} icon={AlertCircle} href="/dashboard/tasks" hint="Needs attention" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Client registrations" value={t.clientRegistrations ?? 0} icon={FileSignature} href="/dashboard/client-registrations" hint={`${t.newClientRegistrations ?? 0} new / submitted`} />
            <StatCard label="Staff registrations" value={t.staffRegistrations ?? 0} icon={UserPlus} href="/dashboard/staff-registrations" hint={`${t.newStaffRegistrations ?? 0} new / submitted`} />
            <StatCard label="Contact enquiries" value={t.enquiries ?? 0} icon={Inbox} href="/dashboard/contact-enquiries" hint={`${t.newEnquiries ?? 0} new`} />
            <StatCard label="Deployment packs sent" value={t.deploymentLettersSent ?? 0} icon={Send} href="/dashboard/deployment-letters" hint={`${t.deploymentLettersPending ?? 0} draft / ready`} />
            <StatCard label="Shortlisted candidates" value={t.shortlisted ?? 0} icon={UserCheck} href="/dashboard/recruitment" hint="Shortlisted applications" />
          </div>

          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#243332]">Needs attention</h2>
                <p className="mt-1 text-sm text-[#6a7a77]">Operational items that may need action this week.</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Link href="/dashboard/documents" className="rounded-xl border border-[#eee8e0] p-4 transition hover:border-[#cfdad6]">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-[#6a7a77]">Documents expiring</p>
                  <FileText className="h-4 w-4 text-amber-700" />
                </div>
                <p className="mt-1 font-display text-2xl text-[#223332]">{t.documentsExpiring ?? 0}</p>
                <p className="text-xs text-[#8a9693]">{t.documentsExpired ?? 0} already expired</p>
              </Link>
              <Link href="/dashboard/payroll" className="rounded-xl border border-[#eee8e0] p-4 transition hover:border-[#cfdad6]">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-[#6a7a77]">Payroll awaiting approval</p>
                  <Wallet className="h-4 w-4 text-[#2f5d57]" />
                </div>
                <p className="mt-1 font-display text-2xl text-[#223332]">{t.payrollDraft ?? 0}</p>
                <p className="text-xs text-[#8a9693]">{t.payrollApproved ?? 0} approved, not paid</p>
              </Link>
              <Link href="/dashboard/attendance" className="rounded-xl border border-[#eee8e0] p-4 transition hover:border-[#cfdad6]">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-[#6a7a77]">Leave requests pending</p>
                  <Clock3 className="h-4 w-4 text-[#2f5d57]" />
                </div>
                <p className="mt-1 font-display text-2xl text-[#223332]">{t.leavePending ?? 0}</p>
                <p className="text-xs text-[#8a9693]">Awaiting HR decision</p>
              </Link>
              <Link href="/dashboard/notifications" className="rounded-xl border border-[#eee8e0] p-4 transition hover:border-[#cfdad6]">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-[#6a7a77]">Unread notifications</p>
                  <AlertCircle className="h-4 w-4 text-[#a05b4f]" />
                </div>
                <p className="mt-1 font-display text-2xl text-[#223332]">{t.notificationsUnread ?? 0}</p>
                <p className="text-xs text-[#8a9693]">Across staffing and recruitment</p>
              </Link>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#243332]">Applications trend</h2>
                  <p className="mt-1 text-sm text-[#6a7a77]">Applications received over the last 6 months.</p>
                </div>
                <Clock3 className="h-5 w-5 text-[#7a8a86]" />
              </div>
              <div className="mt-6">
                <MiniBarChart data={stats?.appsByMonth || []} />
              </div>
            </div>

            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#243332]">Staffing requests trend</h2>
                  <p className="mt-1 text-sm text-[#6a7a77]">Client requests received over the last 6 months.</p>
                </div>
                <Building2 className="h-5 w-5 text-[#7a8a86]" />
              </div>
              <div className="mt-6">
                <MiniBarChart data={stats?.requestsByMonth || []} color="#8a9e7a" />
              </div>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#243332]">Recent applications</h2>
                  <p className="mt-1 text-sm text-[#6a7a77]">Latest candidate applications.</p>
                </div>
                <Link href="/dashboard/recruitment" className="text-sm font-medium text-[#2f5d57] hover:underline">View all</Link>
              </div>
              <div className="space-y-3">
                {(stats?.recentApplications || []).length === 0 ? (
                  <p className="py-6 text-sm text-[#7a8683]">No applications yet. Public applications from the Jobs page will appear here.</p>
                ) : ((stats?.recentApplications || []).slice(0,6).map((a) => {
                  const rec = a as Record<string, unknown>;
                  return (
                  <div key={String(rec.id || rec.reference)} className="flex items-center justify-between gap-4 rounded-xl border border-[#eee8e0] px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#2f3a38]">{String(rec.full_name || rec.fullName || "—")}</p>
                      <p className="truncate text-xs text-[#7a8683]">{String(rec.position || rec.position_needed || "Application")} · {String(rec.reference || "")}</p>
                    </div>
                    <StatusPill value={String(rec.status || "new")} />
                  </div>
                  );
                }))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#243332]">Recent staffing requests</h2>
                  <p className="mt-1 text-sm text-[#6a7a77]">Latest client requests.</p>
                </div>
                <Link href="/dashboard/staffing-requests" className="text-sm font-medium text-[#2f5d57] hover:underline">View all</Link>
              </div>
              <div className="space-y-3">
                {(stats?.recentRequests || []).length === 0 ? (
                  <p className="py-6 text-sm text-[#7a8683]">No staffing requests yet. Requests from the Jobs page will appear here.</p>
                ) : ((stats?.recentRequests || []).slice(0,6).map((r) => {
                  const rec = r as Record<string, unknown>;
                  return (
                  <div key={String(rec.id || rec.reference)} className="flex items-center justify-between gap-4 rounded-xl border border-[#eee8e0] px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#2f3a38]">{String(rec.full_name || rec.fullName || "—")}</p>
                      <p className="truncate text-xs text-[#7a8683]">{String(rec.position_needed || rec.position || "Staffing request")} · {String(rec.reference || "")}</p>
                    </div>
                    <StatusPill value={String(rec.status || "new")} />
                  </div>
                  );
                }))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

