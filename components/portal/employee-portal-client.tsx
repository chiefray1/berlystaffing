"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import { CheckCircle2, Download, FileText, Loader2, Wallet, CalendarDays, Bell, ClipboardList } from "lucide-react";

type AnyRecord = Record<string, unknown>;
type Bundle = {
  demo?: boolean;
  employee: AnyRecord | null;
  leave: AnyRecord[];
  documents: AnyRecord[];
  payslips: AnyRecord[];
  contracts: AnyRecord[];
  tasks: AnyRecord[];
  notifications: AnyRecord[];
};

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "leave", label: "Leave" },
  { key: "documents", label: "Documents" },
  { key: "payslips", label: "Payslips" },
  { key: "tasks", label: "Tasks" },
  { key: "notifications", label: "Notifications" },
] as const;

const selectClass = "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

const LEAVE_TYPES = ["Annual leave", "Sick leave", "Casual leave", "Maternity leave", "Paternity leave", "Unpaid leave", "Other"];

function text(value: unknown) {
  return value == null || value === "" ? "—" : String(value);
}

export function EmployeePortalClient({ email }: { email: string | null }) {
  const [data, setData] = useState<Bundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("overview");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ leaveType: "Annual leave", startDate: "", endDate: "", reason: "" });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/portal/employee", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not load your portal.");
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your portal.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void (async () => { await load(); })(); }, [load]);

  async function submitLeave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/portal/employee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not submit leave request.");
      setSuccess("Leave request submitted for approval.");
      setForm({ leaveType: "Annual leave", startDate: "", endDate: "", reason: "" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit leave request.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="rounded-2xl border border-[#e6e0d8] bg-white p-10 text-center text-[#7a8683]"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" /> Loading your portal...</div>;
  }

  if (error && !data) {
    return <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>;
  }

  const employee = data?.employee;
  const employeeId = employee ? text(employee.id) : null;

  return (
    <div className="space-y-6">
      {error && <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {!employee && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-900">
          No employee record is linked to <span className="font-semibold">{email}</span> yet. Ask HR to link your account to your employment record. You can still submit a leave request below.
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-2 text-sm transition ${tab === t.key ? "bg-[#2f5d57] text-white" : "bg-white text-[#5f6d6a] border border-[#e6e0d8] hover:bg-[#f3f1ed]"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <h2 className="text-lg font-semibold text-[#243332]">My profile</h2>
            {employee ? (
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                {[
                  ["Name", employee.full_name], ["Employee code", employee.employee_code],
                  ["Job title", employee.job_title], ["Department", employee.department],
                  ["Employment type", employee.employment_type], ["Category", employee.employment_category],
                  ["Hire date", employee.hire_date], ["Work location", employee.work_location],
                  ["Email", employee.email], ["Phone", employee.phone],
                  ["Status", employee.status],
                ].map(([label, value]) => (
                  <div key={String(label)}>
                    <dt className="text-xs uppercase tracking-wide text-[#8a9693]">{String(label)}</dt>
                    <dd className="mt-1 text-sm text-[#2f3a38]">
                      {label === "Status" ? <StatusPill value={text(value)} /> : text(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-3 text-sm text-[#7a8683]">No employment record linked.</p>
            )}
          </div>

          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <h2 className="text-lg font-semibold text-[#243332]">Contracts</h2>
            <div className="mt-4 space-y-3">
              {(data?.contracts ?? []).length === 0 ? (
                <p className="text-sm text-[#7a8683]">No contracts on file.</p>
              ) : (data?.contracts ?? []).map((c) => (
                <div key={text(c.id)} className="rounded-xl border border-[#eee8e0] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-[#2f3a38]">{text(c.contract_type)}</p>
                    <StatusPill value={text(c.status)} />
                  </div>
                  <p className="mt-1 text-xs text-[#7a8683]">{text(c.start_date)} → {text(c.end_date)}</p>
                  {c.file_url ? (
                    <a href={String(c.file_url)} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-[#2f5d57] hover:underline">
                      <FileText className="h-4 w-4" /> View contract
                    </a>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "leave" && (
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <form onSubmit={submitLeave} className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-[#2f5d57]" />
              <h2 className="text-lg font-semibold text-[#243332]">Request leave</h2>
            </div>
            <div className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="leaveType">Leave type</Label>
                <select id="leaveType" className={selectClass} value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })}>
                  {LEAVE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start date</Label>
                  <Input id="startDate" type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End date</Label>
                  <Input id="endDate" type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="reason">Reason</Label>
                <Textarea id="reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Briefly explain your request" />
              </div>
              {success && <p className="flex items-center gap-2 text-sm text-green-700"><CheckCircle2 className="h-4 w-4" /> {success}</p>}
              <Button type="submit" disabled={saving} className="w-full">
                {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Submitting...</> : "Submit leave request"}
              </Button>
              {!employeeId && <p className="text-xs text-[#7a8683]">Your request will be linked to your account and reviewed by HR.</p>}
            </div>
          </form>

          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <h2 className="text-lg font-semibold text-[#243332]">My leave requests</h2>
            <div className="mt-4 space-y-3">
              {(data?.leave ?? []).length === 0 ? (
                <p className="text-sm text-[#7a8683]">No leave requests yet.</p>
              ) : (data?.leave ?? []).map((l) => (
                <div key={text(l.id)} className="rounded-xl border border-[#eee8e0] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-[#2f3a38]">{text(l.leave_type)}</p>
                    <StatusPill value={text(l.status)} />
                  </div>
                  <p className="mt-1 text-xs text-[#7a8683]">{text(l.start_date)} → {text(l.end_date)} · {text(l.days)} day(s)</p>
                  {l.review_note ? <p className="mt-2 text-xs text-[#5f6d6a]">HR note: {text(l.review_note)}</p> : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "documents" && (
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
          <h2 className="text-lg font-semibold text-[#243332]">My documents</h2>
          <div className="mt-4 space-y-3">
            {(data?.documents ?? []).length === 0 ? (
              <p className="text-sm text-[#7a8683]">No documents have been uploaded for you yet.</p>
            ) : (data?.documents ?? []).map((d) => (
              <div key={text(d.id)} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#eee8e0] p-4">
                <div>
                  <p className="font-medium text-[#2f3a38]">{text(d.name)}</p>
                  <p className="text-xs text-[#7a8683]">{text(d.category)} · expires {text(d.expires_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusPill value={text(d.status)} />
                  {d.file_url ? <Button asChild size="sm" variant="outline"><a href={String(d.file_url)} target="_blank" rel="noreferrer"><Download className="h-3.5 w-3.5" /> Open</a></Button> : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "payslips" && (
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-[#2f5d57]" />
            <h2 className="text-lg font-semibold text-[#243332]">Payslips</h2>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#f8f6f2] text-[#5f6d6a]">
                <tr><th className="px-3 py-2">Period</th><th className="px-3 py-2">Gross</th><th className="px-3 py-2">Deductions</th><th className="px-3 py-2">Net</th><th className="px-3 py-2">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-[#eee8e0]">
                {(data?.payslips ?? []).length === 0 ? (
                  <tr><td colSpan={5} className="px-3 py-8 text-center text-[#7a8683]">No payslips available yet.</td></tr>
                ) : (data?.payslips ?? []).map((p) => (
                  <tr key={text(p.id)}>
                    <td className="px-3 py-3">{text(p.period)}</td>
                    <td className="px-3 py-3">{text(p.currency)} {text(p.gross_pay)}</td>
                    <td className="px-3 py-3">{text(p.currency)} {text(p.deductions)}</td>
                    <td className="px-3 py-3 font-medium">{text(p.currency)} {text(p.net_pay)}</td>
                    <td className="px-3 py-3"><StatusPill value={text(p.status)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "tasks" && (
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-[#2f5d57]" />
            <h2 className="text-lg font-semibold text-[#243332]">My tasks</h2>
          </div>
          <div className="mt-4 space-y-3">
            {(data?.tasks ?? []).length === 0 ? (
              <p className="text-sm text-[#7a8683]">No tasks assigned to you.</p>
            ) : (data?.tasks ?? []).map((t) => (
              <div key={text(t.id)} className="flex items-center justify-between gap-3 rounded-xl border border-[#eee8e0] p-4">
                <div>
                  <p className="font-medium text-[#2f3a38]">{text(t.title)}</p>
                  <p className="text-xs text-[#7a8683]">Due {text(t.due_date)} · {text(t.priority)} priority</p>
                </div>
                <StatusPill value={text(t.status)} />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "notifications" && (
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#2f5d57]" />
            <h2 className="text-lg font-semibold text-[#243332]">Notifications</h2>
          </div>
          <div className="mt-4 space-y-3">
            {(data?.notifications ?? []).length === 0 ? (
              <p className="text-sm text-[#7a8683]">No notifications.</p>
            ) : (data?.notifications ?? []).map((n) => (
              <div key={text(n.id)} className="rounded-xl border border-[#eee8e0] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-[#2f3a38]">{text(n.title)}</p>
                  {n.status === "unread" ? <Badge className="text-[10px]">new</Badge> : null}
                </div>
                <p className="mt-1 text-sm text-[#5f6d6a]">{text(n.message)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
