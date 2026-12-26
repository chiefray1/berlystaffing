"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import { AlertCircle, Clock3, Loader2, RefreshCw, Search, Timer, Users } from "lucide-react";

type AttendanceRecord = {
  id: string;
  employeeId?: string | null;
  employeeName?: string;
  employeeCode?: string;
  jobTitle?: string;
  department?: string;
  workDate?: string | null;
  clockIn?: string | null;
  clockOut?: string | null;
  clockInAt?: string | null;
  clockOutAt?: string | null;
  workedMinutes?: number | null;
  status?: string | null;
  notes?: string | null;
};

type Bundle = {
  configured: boolean;
  timezone?: string;
  today?: string;
  summary?: { todayCount: number; onDuty: number; monthMinutes: number; totalRecords: number } | null;
  records: AttendanceRecord[];
};

const RANGE_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "7", label: "Last 7 days" },
  { value: "month", label: "This month" },
  { value: "all", label: "All records" },
];

function formatMinutes(total: unknown) {
  const minutes = Math.max(0, Math.round(Number(total || 0)));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours <= 0) return `${rest}m`;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

function formatTime(value: unknown, timeZone: string) {
  if (!value) return "—";
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 5);
  return d.toLocaleTimeString("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}

function formatDay(value: unknown) {
  if (!value) return "—";
  const raw = String(value);
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00Z` : raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function shiftIsoDate(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function StaffAttendanceClient() {
  const [data, setData] = useState<Bundle>({ configured: true, records: [], summary: null });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [range, setRange] = useState("month");
  const [query, setQuery] = useState("");

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetch("/api/admin/staff-attendance", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not load staff clock records.");
      setData({
        configured: json.configured !== false,
        timezone: json.timezone || "Africa/Lagos",
        today: json.today || new Date().toISOString().slice(0, 10),
        summary: json.summary || null,
        records: Array.isArray(json.records) ? json.records : [],
      });
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load staff clock records.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  const timeZone = data.timezone || "Africa/Lagos";
  const today = data.today || new Date().toISOString().slice(0, 10);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const weekStart = shiftIsoDate(today, -6);
    return data.records.filter((r) => {
      const workDate = String(r.workDate || "");
      if (range === "today" && workDate !== today) return false;
      if (range === "7" && (workDate < weekStart || workDate > today)) return false;
      if (range === "month" && !workDate.startsWith(today.slice(0, 7))) return false;
      if (!q) return true;
      return [r.employeeName, r.employeeCode, r.jobTitle, r.department, r.workDate, r.status]
        .map((v) => String(v || "").toLowerCase())
        .some((v) => v.includes(q));
    });
  }, [data.records, range, query, today]);

  return (
    <DashboardShell
      title="Staff Clock Records"
      description="Daily clock-in (work resumption) and clock-out (leaving) times recorded by staff from the staff dashboard."
      actions={
        <Button variant="outline" size="sm" onClick={() => void load(true)} disabled={refreshing || loading}>
          {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Refresh
        </Button>
      }
    >
      <div className="space-y-5">
        {error && (
          <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-none" /> <span>{error}</span>
          </div>
        )}
        {!data.configured && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">
            Supabase is not configured, so staff clock records are unavailable on this deployment.
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
            <div className="flex items-center gap-2 text-[#2f5d57]">
              <Users className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Clocked in today</span>
            </div>
            <p className="mt-3 font-display text-3xl text-[#243332]">{data.summary?.todayCount ?? 0}</p>
            <p className="mt-1 text-xs text-[#7a8683]">{today}</p>
          </div>
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
            <div className="flex items-center gap-2 text-[#2f5d57]">
              <Clock3 className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">On duty now</span>
            </div>
            <p className="mt-3 font-display text-3xl text-[#243332]">{data.summary?.onDuty ?? 0}</p>
            <p className="mt-1 text-xs text-[#7a8683]">Clocked in, not yet clocked out</p>
          </div>
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
            <div className="flex items-center gap-2 text-[#2f5d57]">
              <Timer className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Hours this month</span>
            </div>
            <p className="mt-3 font-display text-3xl text-[#243332]">{formatMinutes(data.summary?.monthMinutes ?? 0)}</p>
            <p className="mt-1 text-xs text-[#7a8683]">From completed clock-in / clock-out days</p>
          </div>
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
            <div className="flex items-center gap-2 text-[#2f5d57]">
              <Clock3 className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Total records</span>
            </div>
            <p className="mt-3 font-display text-3xl text-[#243332]">{data.summary?.totalRecords ?? data.records.length}</p>
            <p className="mt-1 text-xs text-[#7a8683]">Recorded from the staff dashboard</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6e0d8] bg-white p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {RANGE_OPTIONS.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRange(r.value)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  range === r.value ? "bg-[#e7efed] text-[#23413d]" : "text-[#5f6d6a] hover:bg-[#f5f2ed]"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa5a2]" />
            <Input
              aria-label="Search staff clock records"
              className="pl-9"
              placeholder="Search staff, code, date..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-10 text-center text-sm text-[#7a8683]">
            <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading staff clock records...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d9d3ca] bg-white p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f1eeea] text-[#5f6d6a]">
              <Clock3 className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#243332]">
              {data.records.length === 0 ? "No clock records yet" : "No records match these filters"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#6a7a77]">
              {data.records.length === 0 ? (
                <>
                  When staff clock in and out from their{" "}
                  <Link href="/staff-portal" className="font-medium text-[#2f5d57] underline">staff dashboard</Link>, their
                  daily resumption and leaving times will appear here.
                </>
              ) : (
                "Try a different date range or search term."
              )}
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#e6e0d8] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-[#faf8f5]">
                  <tr className="border-b border-[#eee8e0] text-[11px] uppercase tracking-[0.1em] text-[#8a9592]">
                    <th className="px-4 py-3 font-semibold">Staff</th>
                    <th className="px-4 py-3 font-semibold">Work date</th>
                    <th className="px-4 py-3 font-semibold">Clock-in (resumption)</th>
                    <th className="px-4 py-3 font-semibold">Clock-out (leaving)</th>
                    <th className="px-4 py-3 font-semibold">Time worked</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => (
                    <tr key={r.id} className="border-b border-[#f1eeea] last:border-0">
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#2f3a38]">{r.employeeName || "Staff member"}</p>
                        <p className="text-xs text-[#8a9592]">
                          {[r.jobTitle, r.employeeCode, r.department].filter(Boolean).join(" · ") || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-[#2f3a38]">{formatDay(r.workDate)}</td>
                      <td className="px-4 py-3 tabular-nums text-[#2f3a38]">
                        {r.clockInAt ? formatTime(r.clockInAt, timeZone) : r.clockIn ? String(r.clockIn).slice(0, 5) : "—"}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#2f3a38]">
                        {r.clockOutAt ? formatTime(r.clockOutAt, timeZone) : r.clockOut ? String(r.clockOut).slice(0, 5) : "—"}
                      </td>
                      <td className="px-4 py-3 text-[#2f3a38]">
                        {r.workedMinutes != null ? formatMinutes(r.workedMinutes) : r.clockInAt && !r.clockOutAt ? "On duty" : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill value={r.clockInAt && !r.clockOutAt ? "in_progress" : r.status || "present"} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-[#eee8e0] px-4 py-3 text-xs text-[#7a8683]">
              Showing {filtered.length} of {data.records.length} records · Times shown in {timeZone}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
