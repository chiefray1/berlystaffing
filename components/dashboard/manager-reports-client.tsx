"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import {
  AlertCircle, CheckCheck, CheckCircle2, Clock3, FileText, Loader2, MapPin, RefreshCw, UserRound,
} from "lucide-react";

type Report = {
  id: string;
  reference?: string | null;
  managerId?: string | null;
  staffId?: string | null;
  reportType?: string | null;
  title?: string | null;
  content?: string | null;
  location?: string | null;
  reportDate?: string | null;
  periodStart?: string | null;
  periodEnd?: string | null;
  status?: string | null;
  reviewNote?: string | null;
  reviewedAt?: string | null;
  createdAt?: string | null;
  managerName?: string | null;
  managerEmail?: string | null;
  staffName?: string | null;
  staffJobTitle?: string | null;
};

const REPORT_TYPES: Record<string, string> = {
  daily: "Daily report",
  weekly: "Weekly report",
  monthly: "Monthly report",
  attendance: "Attendance",
  location: "Location update",
  incident: "Incident report",
  general: "General report",
};

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "submitted", label: "Awaiting review" },
  { key: "reviewed", label: "Reviewed" },
  { key: "acknowledged", label: "Acknowledged" },
];

function fmtDateTime(value: unknown) {
  if (!value) return "—";
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function ManagerReportsClient({ initialManagerId = "" }: { initialManagerId?: string }) {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [managerFilter, setManagerFilter] = useState(initialManagerId || "all");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/manager-reports", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not load manager reports.");
      const list: Report[] = Array.isArray(json.reports) ? json.reports : [];
      setReports(list);
      setConfigured(json.configured !== false);
      setNotes((prev) => {
        const next = { ...prev };
        for (const r of list) {
          if (!(r.id in next)) next[r.id] = r.reviewNote || "";
        }
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load manager reports.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void (async () => { await load(); })(); }, [load]);

  const managers = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of reports) {
      if (r.managerId) map.set(r.managerId, r.managerName || r.managerEmail || "Manager");
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [reports]);

  const counts = useMemo(() => {
    const base: Record<string, number> = { all: reports.length, submitted: 0, reviewed: 0, acknowledged: 0 };
    for (const r of reports) {
      const s = String(r.status || "submitted");
      base[s] = (base[s] || 0) + 1;
    }
    return base;
  }, [reports]);

  const filtered = useMemo(
    () =>
      reports.filter((r) => {
        const statusOk = statusFilter === "all" || String(r.status || "submitted") === statusFilter;
        const managerOk = managerFilter === "all" || r.managerId === managerFilter;
        return statusOk && managerOk;
      }),
    [reports, statusFilter, managerFilter],
  );

  async function review(report: Report, status: "reviewed" | "acknowledged") {
    setBusyId(report.id);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/manager-reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: report.id, status, reviewNote: notes[report.id] || "" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not update the report.");
      setNotice(`Report "${report.title || report.reference || ""}" marked as ${status}. The manager has been notified.`);
      await load(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the report.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardShell
      title="Manager Reports"
      description="Reports submitted by field managers. Review, add a note and acknowledge to notify the manager."
      actions={
        <Button variant="outline" size="sm" onClick={() => void load(true)} disabled={refreshing || loading}>
          {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Refresh
        </Button>
      }
    >
      <div className="space-y-5">
        {error && (
          <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-none" /><span>{error}</span>
          </div>
        )}
        {notice && (
          <div className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none" /><span>{notice}</span>
          </div>
        )}

        {!configured && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">
            Supabase is not configured, so manager reports are unavailable on this deployment.
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6e0d8] bg-white p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setStatusFilter(f.key)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${statusFilter === f.key ? "bg-[#e7efed] text-[#23413d]" : "text-[#5f6d6a] hover:bg-[#f5f2ed]"}`}
              >
                {f.label}
                <span className="rounded-full bg-white/80 px-2 text-xs text-[#5f6d6a]">{counts[f.key] || 0}</span>
              </button>
            ))}
          </div>
          <select
            aria-label="Filter by manager"
            className="h-9 rounded-lg border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38]"
            value={managerFilter}
            onChange={(e) => setManagerFilter(e.target.value)}
          >
            <option value="all">All managers</option>
            {managers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-10 text-center text-sm text-[#7a8683]">
            <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading manager reports...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d9d3ca] bg-white p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f1eeea] text-[#5f6d6a]"><FileText className="h-5 w-5" /></div>
            <h2 className="mt-4 text-lg font-semibold text-[#243332]">
              {reports.length === 0 ? "No manager reports yet" : "No reports match these filters"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#6a7a77]">
              {reports.length === 0
                ? "When a manager submits a report from the manager portal (/managers), it will appear here for review."
                : "Try another status or manager filter."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((r) => {
              const status = String(r.status || "submitted");
              const busy = busyId === r.id;
              return (
                <article key={r.id} className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7a8683]">
                        <span className="rounded-full bg-[#e7efed] px-2.5 py-1 text-[#23413d]">{REPORT_TYPES[String(r.reportType || "general")] || "Report"}</span>
                        {r.reference && <span className="rounded-full bg-[#f1eeea] px-2.5 py-1 tracking-normal text-[#5f6d6a]">{r.reference}</span>}
                        <span className="inline-flex items-center gap-1 tracking-normal normal-case"><Clock3 className="h-3.5 w-3.5" /> {fmtDateTime(r.createdAt)}</span>
                      </div>
                      <h2 className="mt-2 font-display text-2xl text-[#243332]">{r.title || "Untitled report"}</h2>
                      <p className="mt-1 text-sm text-[#5f6d6a]">
                        From <span className="font-medium text-[#31403e]">{r.managerName || "Manager"}</span>
                        {r.managerEmail ? ` (${r.managerEmail})` : ""}
                        {r.staffName ? ` · About ${r.staffName}${r.staffJobTitle ? ` (${r.staffJobTitle})` : ""}` : ""}
                      </p>
                    </div>
                    <StatusPill value={status} />
                  </div>

                  <p className="mt-4 whitespace-pre-wrap rounded-xl border border-[#eee8e0] bg-[#faf8f5] p-4 text-sm leading-7 text-[#3f4d4b]">{r.content || "—"}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#7a8683]">
                    {r.reportDate && <span>Report date: {r.reportDate}</span>}
                    {r.periodStart && r.periodEnd && (
                      <span className="rounded-full bg-[#f1eeea] px-2.5 py-0.5 font-medium text-[#5f6d6a]">
                        Period: {r.periodStart} to {r.periodEnd}
                      </span>
                    )}
                    {r.location && <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {r.location}</span>}
                    {r.staffName && <span className="inline-flex items-center gap-1.5"><UserRound className="h-3.5 w-3.5" /> {r.staffName}</span>}
                    {r.reviewedAt && <span>Last reviewed: {fmtDateTime(r.reviewedAt)}</span>}
                  </div>

                  <div className="mt-4 rounded-xl border border-[#e6e0d8] p-4">
                    <label htmlFor={`note-${r.id}`} className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">
                      Review note (sent to the manager with your acknowledgement)
                    </label>
                    <Textarea
                      id={`note-${r.id}`}
                      rows={2}
                      maxLength={2000}
                      className="mt-2"
                      placeholder="Optional note for the manager..."
                      value={notes[r.id] ?? ""}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [r.id]: e.target.value }))}
                    />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-[#7a8683]">
                        {status === "submitted" ? "This report is awaiting your review." : `Current status: ${status}.`}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void review(r, "reviewed")}>
                          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />} Mark reviewed
                        </Button>
                        <Button type="button" size="sm" disabled={busy} onClick={() => void review(r, "acknowledged")}>
                          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCheck className="h-3.5 w-3.5" />} Acknowledge
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
