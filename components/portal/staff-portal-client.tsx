"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import {
  AlertCircle, CalendarDays, CheckCircle2, Clock3, LogIn, LogOut, Loader2, RefreshCw, Timer, UserRound,
} from "lucide-react";

type AnyRecord = Record<string, unknown>;

type StaffToday = {
  workDate: string;
  time: string;
  serverNow: string;
  clockedIn: boolean;
  clockedOut: boolean;
  canClockIn: boolean;
  canClockOut: boolean;
  record: AnyRecord | null;
  openRecord: AnyRecord | null;
};

type StaffBundle = {
  configured?: boolean;
  employee: AnyRecord | null;
  timezone: string;
  today: StaffToday;
  history: AnyRecord[];
  summary: {
    monthDays: number;
    monthMinutes: number;
    monthLabel: string;
    totalDays: number;
    totalMinutes: number;
    lastClockInAt: string | null;
  };
};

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
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleTimeString("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}

function formatDay(value: unknown) {
  if (!value) return "—";
  const raw = String(value);
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00Z` : raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatTimeLabel(record: AnyRecord | null, isoKey: string, textKey: string, timeZone: string) {
  if (!record) return "—";
  const iso = record[isoKey];
  if (iso) return formatTime(iso, timeZone);
  const text = record[textKey];
  return text ? String(text).slice(0, 5) : "—";
}

export function StaffPortalClient({ profileName }: { profileName?: string | null }) {
  const [data, setData] = useState<StaffBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState<"clock_in" | "clock_out" | "">("");
  const [now, setNow] = useState<Date | null>(null);

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetch("/api/portal/staff", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not load your staff dashboard.");
      setData(json as StaffBundle);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your staff dashboard.");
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

  useEffect(() => {
    const tick = () => setNow(new Date());
    const frame = window.requestAnimationFrame(tick);
    const timer = window.setInterval(tick, 1000);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearInterval(timer);
    };
  }, []);

  async function recordAttendance(action: "clock_in" | "clock_out") {
    setBusy(action);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/portal/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not record your attendance.");
      if (json.employee !== undefined && json.today) {
        setData({
          configured: json.configured,
          employee: json.employee,
          timezone: json.timezone,
          today: json.today,
          history: json.history || [],
          summary: json.summary,
        });
      } else {
        await load(true);
      }
      setNotice(json.message || (action === "clock_in" ? "Clocked in." : "Clocked out."));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not record your attendance.");
      await load(true);
    } finally {
      setBusy("");
    }
  }

  const timeZone = data?.timezone || "Africa/Lagos";
  const employee = data?.employee ?? null;
  const today = data?.today;
  const openRecord = today?.openRecord ?? null;
  const history = data?.history ?? [];
  const summary = data?.summary;

  const liveClock = useMemo(() => {
    if (!now) return null;
    try {
      return {
        time: now.toLocaleTimeString("en-GB", {
          timeZone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hourCycle: "h23",
        }),
        date: now.toLocaleDateString("en-GB", {
          timeZone,
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
      };
    } catch {
      return { time: now.toLocaleTimeString("en-GB"), date: now.toLocaleDateString("en-GB") };
    }
  }, [now, timeZone]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#e6e0d8] bg-white p-10 text-center text-[#7a8683]">
        <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" /> Loading your staff dashboard...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error || "Could not load your staff dashboard."}
      </div>
    );
  }

  const activeRecord = today?.record ?? openRecord;
  const clockInLabel = formatTimeLabel(activeRecord, "clockInAt", "clockIn", timeZone);
  const clockOutLabel = formatTimeLabel(today?.record ?? null, "clockOutAt", "clockOut", timeZone);

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-none" /> <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none" /> <span>{notice}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Today&apos;s work day</p>
              <h2 className="mt-1 font-display text-3xl leading-tight text-[#243332]">
                {liveClock?.date || formatDay(today?.workDate)}
              </h2>
              <p className="mt-1 text-xs text-[#7a8683]">West Africa Time ({timeZone})</p>
            </div>
            <div className="text-right">
              <p className="font-display text-3xl leading-none text-[#223332] tabular-nums">{liveClock?.time || "--:--:--"}</p>
              <p className="mt-1 text-xs text-[#7a8683]">Live clock</p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#eee8e0] bg-[#fcfaf7] p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7a8683]">
                <LogIn className="h-3.5 w-3.5" /> Resumption time
              </p>
              <p className="mt-2 font-display text-2xl text-[#223332] tabular-nums">
                {today?.clockedIn ? clockInLabel : activeRecord ? clockInLabel : "—"}
              </p>
              <p className="mt-1 text-xs text-[#7a8683]">Clock-in</p>
            </div>
            <div className="rounded-xl border border-[#eee8e0] bg-[#fcfaf7] p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7a8683]">
                <LogOut className="h-3.5 w-3.5" /> Leaving time
              </p>
              <p className="mt-2 font-display text-2xl text-[#223332] tabular-nums">
                {today?.clockedOut ? clockOutLabel : "—"}
              </p>
              <p className="mt-1 text-xs text-[#7a8683]">Clock-out</p>
            </div>
            <div className="rounded-xl border border-[#eee8e0] bg-[#fcfaf7] p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7a8683]">
                <Timer className="h-3.5 w-3.5" /> Time worked today
              </p>
              <p className="mt-2 font-display text-2xl text-[#223332] tabular-nums">
                {today?.record?.workedMinutes != null ? formatMinutes(today.record.workedMinutes) : "—"}
              </p>
              <p className="mt-1 text-xs text-[#7a8683]">Recorded hours</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={() => void recordAttendance("clock_in")}
              disabled={busy !== "" || !today?.canClockIn}
              className="min-w-[160px]"
            >
              {busy === "clock_in" ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />} Clock in
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void recordAttendance("clock_out")}
              disabled={busy !== "" || !today?.canClockOut}
              className="min-w-[160px]"
            >
              {busy === "clock_out" ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />} Clock out
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => void load(true)} disabled={refreshing || busy !== ""}>
              {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Refresh
            </Button>
          </div>

          <div className="mt-4 rounded-xl border border-[#e6e0d8] bg-[#faf8f5] px-4 py-3 text-sm text-[#5f6d6a]">
            {today?.clockedIn && today?.clockedOut ? (
              <span>
                You clocked in at <strong className="text-[#2f3a38]">{clockInLabel}</strong> and clocked out at{" "}
                <strong className="text-[#2f3a38]">{clockOutLabel}</strong>. Time worked:{" "}
                <strong className="text-[#2f3a38]">{formatMinutes(today.record?.workedMinutes)}</strong>.
              </span>
            ) : today?.clockedIn ? (
              <span>
                You clocked in at <strong className="text-[#2f3a38]">{clockInLabel}</strong>. You are currently on duty —
                remember to clock out when you leave.
              </span>
            ) : openRecord ? (
              <span>
                You have an open shift from <strong className="text-[#2f3a38]">{formatDay(openRecord.workDate)}</strong>{" "}
                (clocked in at <strong className="text-[#2f3a38]">{clockInLabel}</strong>). Clock out when you finish.
              </span>
            ) : (
              <span>You have not clocked in today yet. Clock in when you resume work for the day.</span>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
          <div className="flex items-center gap-2">
            <UserRound className="h-4 w-4 text-[#2f5d57]" />
            <h2 className="font-display text-2xl text-[#243332]">My staff profile</h2>
          </div>
          {employee ? (
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {[
                ["Name", employee.fullName],
                ["Employee code", employee.employeeCode],
                ["Job title", employee.jobTitle],
                ["Department", employee.department],
                ["Work location", employee.workLocation],
                ["Status", employee.status],
                ["Email", employee.email],
                ["Phone", employee.phone],
              ].map(([label, value]) => (
                <div key={String(label)}>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8a9592]">{String(label)}</dt>
                  <dd className="mt-1 text-sm text-[#2f3a38]">{value ? String(value) : "—"}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">
              No employee record is linked to <span className="font-semibold">{profileName || "your account"}</span> yet.
              Clocking in will create your staff attendance record automatically, and HR can link your full employment
              profile.
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/employee-portal">Leave, documents &amp; payslips</Link>
            </Button>
          </div>
        </section>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
          <div className="flex items-center gap-2 text-[#2f5d57]">
            <CalendarDays className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Days clocked in this month</span>
          </div>
          <p className="mt-3 font-display text-3xl text-[#243332]">{summary?.monthDays ?? 0}</p>
          <p className="mt-1 text-xs text-[#7a8683]">Month of {summary?.monthLabel || "—"}</p>
        </div>
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
          <div className="flex items-center gap-2 text-[#2f5d57]">
            <Clock3 className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Hours worked this month</span>
          </div>
          <p className="mt-3 font-display text-3xl text-[#243332]">{formatMinutes(summary?.monthMinutes ?? 0)}</p>
          <p className="mt-1 text-xs text-[#7a8683]">From completed clock-in / clock-out days</p>
        </div>
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
          <div className="flex items-center gap-2 text-[#2f5d57]">
            <Timer className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">All-time recorded</span>
          </div>
          <p className="mt-3 font-display text-3xl text-[#243332]">{formatMinutes(summary?.totalMinutes ?? 0)}</p>
          <p className="mt-1 text-xs text-[#7a8683]">
            {summary?.totalDays ?? 0} day{summary?.totalDays === 1 ? "" : "s"} clocked in
            {summary?.lastClockInAt ? ` · Last: ${formatDay(summary.lastClockInAt)}` : ""}
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-[#243332]">Attendance history</h2>
            <p className="mt-1 text-sm text-[#6a7a77]">Your daily work resumption and leaving times.</p>
          </div>
          <span className="text-xs text-[#7a8683]">{history.length} record{history.length === 1 ? "" : "s"}</span>
        </div>

        {history.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-[#d9d3ca] p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f1eeea] text-[#5f6d6a]">
              <Clock3 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[#243332]">No attendance records yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#6a7a77]">
              Use the Clock in button above when you resume work today. Your daily clock-in and clock-out times will be
              listed here.
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#eee8e0] text-[11px] uppercase tracking-[0.1em] text-[#8a9592]">
                  <th className="px-3 py-3 font-semibold">Work date</th>
                  <th className="px-3 py-3 font-semibold">Clock-in (resumption)</th>
                  <th className="px-3 py-3 font-semibold">Clock-out (leaving)</th>
                  <th className="px-3 py-3 font-semibold">Time worked</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map((row) => (
                  <tr key={String(row.id)} className="border-b border-[#f1eeea] last:border-0">
                    <td className="px-3 py-3 text-[#2f3a38]">{formatDay(row.workDate)}</td>
                    <td className="px-3 py-3 tabular-nums text-[#2f3a38]">
                      {formatTimeLabel(row, "clockInAt", "clockIn", timeZone)}
                    </td>
                    <td className="px-3 py-3 tabular-nums text-[#2f3a38]">
                      {formatTimeLabel(row, "clockOutAt", "clockOut", timeZone)}
                    </td>
                    <td className="px-3 py-3 text-[#2f3a38]">
                      {row.workedMinutes != null ? formatMinutes(row.workedMinutes) : row.clockIn && !row.clockOut ? "On duty" : "—"}
                    </td>
                    <td className="px-3 py-3">
                      <StatusPill value={row.clockIn && !row.clockOut ? "in_progress" : row.status || "present"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
