"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import { StaffLocationMap } from "@/components/maps/staff-location-map";
import {
  normalizeManagerAssignments,
  staffHasAssignedCoords,
  staffHasCurrentCoords,
} from "@/lib/maps/staff-locations";
import {
  AlertCircle, CheckCircle2, ChevronDown, ChevronUp, Clock3, Crosshair, ExternalLink,
  FileText, Loader2, Map as MapIcon, MapPin, Navigation, RefreshCw, Send, UserRound, Users,
} from "lucide-react";

type StaffInfo = {
  id?: string;
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  jobTitle?: string | null;
  department?: string | null;
  employeeCode?: string | null;
  workLocation?: string | null;
  status?: string | null;
};

type LocationEntry = {
  id?: string;
  locationLabel?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  accuracyM?: number | null;
  recordedAt?: string | null;
};

type Assignment = {
  id: string;
  managerId?: string;
  staffId?: string;
  assignedLocation?: string | null;
  assignedLat?: number | null;
  assignedLng?: number | null;
  currentLocation?: string | null;
  currentLat?: number | null;
  currentLng?: number | null;
  locationUpdatedAt?: string | null;
  status?: string | null;
  notes?: string | null;
  createdAt?: string | null;
  staff?: StaffInfo | null;
  locationHistory?: LocationEntry[];
};

type Report = {
  id: string;
  reference?: string | null;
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
};

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "on_duty", label: "On duty" },
  { value: "off_duty", label: "Off duty" },
  { value: "on_leave", label: "On leave" },
  { value: "completed", label: "Completed" },
];

const REPORT_TYPE_OPTIONS = [
  { value: "daily", label: "Daily report" },
  { value: "weekly", label: "Weekly report" },
  { value: "monthly", label: "Monthly report" },
  { value: "attendance", label: "Attendance" },
  { value: "location", label: "Location update" },
  { value: "incident", label: "Incident report" },
  { value: "general", label: "General report" },
];

const selectClass =
  "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

function text(value: unknown) {
  return value == null || value === "" ? "—" : String(value);
}

function fmtDateTime(value: unknown) {
  if (!value) return "—";
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function coordsUrl(lat: number | null | undefined, lng: number | null | undefined) {
  if (lat == null || lng == null) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
}

function labelUrl(label: string | null | undefined) {
  if (!label) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(label)}`;
}

function reportTypeLabel(value: string | null | undefined) {
  return REPORT_TYPE_OPTIONS.find((o) => o.value === value)?.label || value || "Report";
}

export function ManagerPortalClient() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<"staff" | "map" | "reports">("staff");
  const [statusFilter, setStatusFilter] = useState("all");
  const [reportForm, setReportForm] = useState({
    reportType: "daily",
    staffId: "",
    title: "",
    reportDate: new Date().toISOString().slice(0, 10),
    periodStart: "",
    periodEnd: "",
    location: "",
    content: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const [staffRes, reportsRes] = await Promise.all([
        fetch("/api/manager/staff", { cache: "no-store" }),
        fetch("/api/manager/reports", { cache: "no-store" }),
      ]);
      const staffData = await staffRes.json();
      if (!staffRes.ok) throw new Error(staffData.error || "Could not load assigned staff.");
      const reportsData = await reportsRes.json();
      if (!reportsRes.ok) throw new Error(reportsData.error || "Could not load reports.");
      setAssignments(Array.isArray(staffData.assignments) ? staffData.assignments : []);
      setReports(Array.isArray(reportsData.reports) ? reportsData.reports : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the manager portal.");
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

  // Keep the map fresh while a manager is viewing the Map tab.
  useEffect(() => {
    if (tab !== "map") return;
    const timer = window.setInterval(() => {
      void load(true);
    }, 45000);
    return () => window.clearInterval(timer);
  }, [tab, load]);

  const mapStaff = useMemo(() => normalizeManagerAssignments(assignments), [assignments]);
  const mappedStaffCount = useMemo(
    () => mapStaff.filter((s) => staffHasAssignedCoords(s) || staffHasCurrentCoords(s)).length,
    [mapStaff],
  );

  const flash = useCallback((message: string) => {
    setNotice(message);
    setError("");
  }, []);

  const activeAssignments = useMemo(
    () => assignments.filter((a) => !["completed", "ended", "inactive"].includes(String(a.status || "active"))),
    [assignments],
  );

  const staffOptions = useMemo(
    () =>
      assignments.map((a) => ({
        id: a.staffId || a.staff?.id || "",
        name: a.staff?.fullName || "Staff member",
        jobTitle: a.staff?.jobTitle || "",
      })).filter((s) => s.id),
    [assignments],
  );

  const filteredAssignments = useMemo(
    () => assignments.filter((a) => statusFilter === "all" || String(a.status || "active") === statusFilter),
    [assignments, statusFilter],
  );

  const pendingReports = reports.filter((r) => String(r.status || "submitted") === "submitted").length;

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/manager/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reportForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit the report.");
      setReportForm({
        reportType: "daily",
        staffId: "",
        title: "",
        reportDate: new Date().toISOString().slice(0, 10),
        periodStart: "",
        periodEnd: "",
        location: "",
        content: "",
      });
      flash(`Report submitted to the superadmin${data.report?.reference ? ` (${data.report.reference})` : ""}.`);
      await load(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit the report.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-none" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<Users className="h-4 w-4" />} label="Assigned staff" value={activeAssignments.length} hint={`${assignments.length} total assignments`} />
        <StatCard icon={<Navigation className="h-4 w-4" />} label="Locations tracked" value={assignments.filter((a) => a.currentLocation || (a.currentLat != null && a.currentLng != null)).length} hint="Staff with a current location" />
        <StatCard icon={<FileText className="h-4 w-4" />} label="Reports sent" value={reports.length} hint={`${pendingReports} awaiting review`} />
        <StatCard icon={<Clock3 className="h-4 w-4" />} label="Last update" value={latestUpdate(assignments)} small hint="Most recent location change" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-xl border border-[#e6e0d8] bg-white p-1">
          <button
            type="button"
            onClick={() => setTab("staff")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${tab === "staff" ? "bg-[#e7efed] text-[#23413d]" : "text-[#5f6d6a] hover:text-[#23413d]"}`}
          >
            <Users className="h-4 w-4" /> My staff
            <span className="rounded-full bg-white/80 px-2 text-xs">{assignments.length}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("map")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${tab === "map" ? "bg-[#e7efed] text-[#23413d]" : "text-[#5f6d6a] hover:text-[#23413d]"}`}
          >
            <MapIcon className="h-4 w-4" /> Map
            <span className="rounded-full bg-white/80 px-2 text-xs">{mappedStaffCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("reports")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${tab === "reports" ? "bg-[#e7efed] text-[#23413d]" : "text-[#5f6d6a] hover:text-[#23413d]"}`}
          >
            <FileText className="h-4 w-4" /> Reports
            <span className="rounded-full bg-white/80 px-2 text-xs">{reports.length}</span>
          </button>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load(true)} disabled={refreshing || loading}>
          {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Refresh
        </Button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-10 text-center text-sm text-[#7a8683]">
          <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading your portal...</span>
        </div>
      ) : tab === "staff" ? (
        <div className="space-y-4">
          {assignments.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]" htmlFor="staff-status-filter">Filter status</label>
              <select id="staff-status-filter" className="h-9 rounded-lg border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38]" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All staff ({assignments.length})</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label} ({assignments.filter((a) => String(a.status || "active") === s.value).length})
                  </option>
                ))}
              </select>
            </div>
          )}

          {filteredAssignments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d9d3ca] bg-white p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f1eeea] text-[#5f6d6a]">
                <UserRound className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-[#243332]">
                {assignments.length === 0 ? "No staff assigned yet" : "No staff match this filter"}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#6a7a77]">
                {assignments.length === 0
                  ? "When the superadmin assigns staff to you, they will appear here with their assigned location. You can then track their current location, update their status and send reports."
                  : "Try a different status filter to see the rest of your team."}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {filteredAssignments.map((a) => (
                <StaffCard
                  key={`${a.id}:${a.status || "active"}:${a.locationUpdatedAt || ""}`}
                  assignment={a}
                  onChanged={async (message) => {
                    if (message) flash(message);
                    await load(true);
                  }}
                  onError={(message) => {
                    setNotice("");
                    setError(message);
                  }}
                  onReport={(staffId) => {
                    setReportForm((f) => ({ ...f, staffId, reportType: "daily" }));
                    setTab("reports");
                    setNotice("");
                  }}
                />
              ))}
            </div>
          )}
        </div>
      ) : tab === "map" ? (
        <StaffLocationMap
          staff={mapStaff}
          title="Staff location map"
          subtitle="See where each of your assigned staff is deployed and where they were last recorded, all on one map."
          height={560}
          showManager={false}
          emptyMessage="No staff are assigned to you yet. When the superadmin assigns staff with map coordinates, they will appear here."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
          <form onSubmit={submitReport} className="h-fit rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <div className="flex items-center gap-2">
              <Send className="h-4 w-4 text-[#2f5d57]" />
              <h2 className="font-display text-2xl text-[#243332]">Send a report</h2>
            </div>
            <p className="mt-1 text-sm leading-6 text-[#6a7a77]">Reports go straight to the superadmin dashboard for review and acknowledgement.</p>

            <div className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="reportType">Report type</Label>
                  <select id="reportType" className={selectClass} value={reportForm.reportType} onChange={(e) => setReportForm({ ...reportForm, reportType: e.target.value })}>
                    {REPORT_TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reportDate">Report date</Label>
                  <Input id="reportDate" type="date" value={reportForm.reportDate} onChange={(e) => setReportForm({ ...reportForm, reportDate: e.target.value })} />
                </div>
              </div>
              {(reportForm.reportType === "weekly" || reportForm.reportType === "monthly") && (
                <div className="rounded-xl border border-[#e6e0d8] bg-[#faf8f5] p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7a8683]">
                    {reportForm.reportType === "weekly" ? "Week covered" : "Month covered"}
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="periodStart">Period start</Label>
                      <Input id="periodStart" type="date" value={reportForm.periodStart} onChange={(e) => setReportForm({ ...reportForm, periodStart: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="periodEnd">Period end</Label>
                      <Input id="periodEnd" type="date" value={reportForm.periodEnd} onChange={(e) => setReportForm({ ...reportForm, periodEnd: e.target.value })} />
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-[#7a8683]">
                    Leave both blank to use {reportForm.reportType === "weekly" ? "this week (Monday–Sunday)" : "this month (1st–last day)"}.
                  </p>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="reportStaff">Related staff (optional)</Label>
                <select id="reportStaff" className={selectClass} value={reportForm.staffId} onChange={(e) => setReportForm({ ...reportForm, staffId: e.target.value })}>
                  <option value="">General report (no specific staff)</option>
                  {staffOptions.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}{s.jobTitle ? ` — ${s.jobTitle}` : ""}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="reportTitle">Title</Label>
                <Input id="reportTitle" required maxLength={160} placeholder="e.g. Daily field update — Lekki team" value={reportForm.title} onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reportLocation">Location (optional)</Label>
                <Input id="reportLocation" maxLength={300} placeholder="Where did this take place?" value={reportForm.location} onChange={(e) => setReportForm({ ...reportForm, location: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reportContent">Report details</Label>
                <Textarea id="reportContent" required rows={6} maxLength={6000} placeholder="Share attendance, activities, incidents, staff performance or anything the superadmin should know." value={reportForm.content} onChange={(e) => setReportForm({ ...reportForm, content: e.target.value })} />
              </div>
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Submit report
              </Button>
            </div>
          </form>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl text-[#243332]">My reports</h2>
              <span className="text-xs text-[#7a8683]">{reports.length} submitted</span>
            </div>
            {reports.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#d9d3ca] bg-white p-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f1eeea] text-[#5f6d6a]"><FileText className="h-5 w-5" /></div>
                <h3 className="mt-4 text-lg font-semibold text-[#243332]">No reports sent yet</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-7 text-[#6a7a77]">Use the form to send your first daily, weekly, monthly, attendance, location or incident report to the superadmin.</p>
              </div>
            ) : (
              reports.map((r) => (
                <article key={r.id} className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7a8683]">
                        <span>{reportTypeLabel(r.reportType)}</span>
                        {r.reference && <span className="rounded-full bg-[#f1eeea] px-2 py-0.5 normal-case tracking-normal text-[#5f6d6a]">{r.reference}</span>}
                      </div>
                      <h3 className="mt-2 text-lg font-semibold text-[#243332]">{text(r.title)}</h3>
                    </div>
                    <StatusPill value={String(r.status || "submitted")} />
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#4d5b59]">{text(r.content)}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#7a8683]">
                    <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" /> {fmtDateTime(r.createdAt)}</span>
                    {r.reportDate && <span>Report date: {r.reportDate}</span>}
                    {r.periodStart && r.periodEnd && <span>Period: {r.periodStart} to {r.periodEnd}</span>}
                    {r.location && <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {r.location}</span>}
                    {r.staffId && (
                      <span className="inline-flex items-center gap-1.5">
                        <UserRound className="h-3.5 w-3.5" />
                        {staffOptions.find((s) => s.id === r.staffId)?.name || "Staff member"}
                      </span>
                    )}
                  </div>
                  {r.reviewNote && (
                    <div className="mt-4 rounded-xl border border-[#e6e0d8] bg-[#faf8f5] p-3 text-sm text-[#4d5b59]">
                      <span className="font-semibold text-[#31403e]">Superadmin note:</span> {r.reviewNote}
                      {r.reviewedAt && <span className="mt-1 block text-xs text-[#7a8683]">{fmtDateTime(r.reviewedAt)}</span>}
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function latestUpdate(assignments: Assignment[]) {
  const times = assignments
    .map((a) => (a.locationUpdatedAt ? new Date(a.locationUpdatedAt).getTime() : NaN))
    .filter((t) => Number.isFinite(t));
  if (!times.length) return "—";
  return fmtDateTime(new Date(Math.max(...times)).toISOString());
}

function StatCard({ icon, label, value, hint, small }: { icon: React.ReactNode; label: string; value: React.ReactNode; hint: string; small?: boolean }) {
  return (
    <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
      <div className="flex items-center gap-2 text-[#2f5d57]">
        {icon}
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">{label}</span>
      </div>
      <div className={`mt-3 font-display text-[#243332] ${small ? "text-lg leading-7" : "text-3xl"}`}>{value}</div>
      <p className="mt-1 text-xs leading-5 text-[#7a8683]">{hint}</p>
    </div>
  );
}

function StaffCard({
  assignment,
  onChanged,
  onError,
  onReport,
}: {
  assignment: Assignment;
  onChanged: (message?: string) => Promise<void> | void;
  onError: (message: string) => void;
  onReport: (staffId: string) => void;
}) {
  const staff = assignment.staff || {};
  const staffId = assignment.staffId || staff.id || "";
  const name = staff.fullName || "Staff member";
  const status = assignment.status || "active";

  const [statusValue, setStatusValue] = useState(status);
  const [editorOpen, setEditorOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [locationLabel, setLocationLabel] = useState(assignment.currentLocation || "");
  const [lat, setLat] = useState(assignment.currentLat != null ? String(assignment.currentLat) : "");
  const [lng, setLng] = useState(assignment.currentLng != null ? String(assignment.currentLng) : "");
  const [accuracy, setAccuracy] = useState("");
  const [notes, setNotes] = useState(assignment.notes || "");
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingLocation, setSavingLocation] = useState(false);
  const [geoBusy, setGeoBusy] = useState(false);
  const [geoMessage, setGeoMessage] = useState("");
  const [formError, setFormError] = useState("");

  const assignedMap = coordsUrl(assignment.assignedLat, assignment.assignedLng) || labelUrl(assignment.assignedLocation);
  const currentMap = coordsUrl(assignment.currentLat, assignment.currentLng) || labelUrl(assignment.currentLocation);
  const hasCurrent = Boolean(assignment.currentLocation || (assignment.currentLat != null && assignment.currentLng != null));
  const history = assignment.locationHistory || [];

  async function updateStatus(next: string) {
    const previous = statusValue;
    setStatusValue(next);
    setSavingStatus(true);
    setFormError("");
    try {
      const res = await fetch("/api/manager/staff", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: assignment.id, status: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update staff status.");
      await onChanged(`${name} is now marked as ${STATUS_OPTIONS.find((s) => s.value === next)?.label || next}.`);
    } catch (err) {
      setStatusValue(previous);
      onError(err instanceof Error ? err.message : "Could not update staff status.");
    } finally {
      setSavingStatus(false);
    }
  }

  function openEditor() {
    if (!editorOpen) {
      setLocationLabel(assignment.currentLocation || "");
      setLat(assignment.currentLat != null ? String(assignment.currentLat) : "");
      setLng(assignment.currentLng != null ? String(assignment.currentLng) : "");
      setAccuracy("");
      setNotes(assignment.notes || "");
      setGeoMessage("");
      setFormError("");
    }
    setEditorOpen((v) => !v);
  }

  function captureLocation() {
    if (!navigator.geolocation) {
      setGeoMessage("Geolocation is not supported by this browser. Enter coordinates manually.");
      return;
    }
    setGeoBusy(true);
    setGeoMessage("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude.toFixed(6));
        setLng(position.coords.longitude.toFixed(6));
        setAccuracy(String(Math.round(position.coords.accuracy)));
        setGeoBusy(false);
        setGeoMessage("Location captured. Add a short description of where the staff member is, then save.");
      },
      (err) => {
        setGeoBusy(false);
        if (err.code === 1) setGeoMessage("Location permission was denied. Enter a location description or coordinates manually.");
        else setGeoMessage("Could not read the current location. Enter a location description or coordinates manually.");
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 },
    );
  }

  async function saveLocation(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!locationLabel.trim() && !lat.trim() && !lng.trim()) {
      setFormError("Enter a location description or capture coordinates first.");
      return;
    }
    setSavingLocation(true);
    try {
      const res = await fetch("/api/manager/staff", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: assignment.id,
          currentLocation: locationLabel,
          currentLat: lat,
          currentLng: lng,
          ...(accuracy.trim() ? { accuracyM: accuracy } : {}),
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update the staff location.");
      setEditorOpen(false);
      setAccuracy("");
      setGeoMessage("");
      await onChanged(`Current location updated for ${name}.`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not update the staff location.");
    } finally {
      setSavingLocation(false);
    }
  }

  return (
    <article className="flex flex-col rounded-2xl border border-[#e6e0d8] bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#dfeae7] font-display text-lg text-[#2f5d57]">
            {name.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold text-[#243332]">{name}</h3>
            <p className="mt-0.5 truncate text-sm text-[#6a7a77]">
              {[staff.jobTitle, staff.department].filter(Boolean).join(" · ") || "Staff member"}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#7a8683]">
              {staff.employeeCode && <span>{staff.employeeCode}</span>}
              {staff.phone && <a className="hover:text-[#23413d] hover:underline" href={`tel:${staff.phone}`}>{staff.phone}</a>}
              {staff.email && <a className="hover:text-[#23413d] hover:underline" href={`mailto:${staff.email}`}>{staff.email}</a>}
            </div>
          </div>
        </div>
        <StatusPill value={String(statusValue || "active")} />
      </div>

      <div className="mt-4 grid gap-3 rounded-xl border border-[#eee8e0] bg-[#faf8f5] p-4 sm:grid-cols-2">
        <div>
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7a8683]">
            <MapPin className="h-3.5 w-3.5 text-[#2f5d57]" /> Assigned location
          </p>
          <p className="mt-1.5 text-sm font-medium leading-6 text-[#31403e]">{text(assignment.assignedLocation)}</p>
          {assignment.assignedLocation || assignedMap ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs">
              {assignedMap && (
                <a href={assignedMap} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#2f5d57] hover:underline">
                  View on map <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {assignment.assignedLat != null && assignment.assignedLng != null && (
                <span className="text-[#7a8683]">{Number(assignment.assignedLat).toFixed(4)}, {Number(assignment.assignedLng).toFixed(4)}</span>
              )}
            </div>
          ) : null}
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7a8683]">
            <Navigation className="h-3.5 w-3.5 text-[#2f5d57]" /> Current location
          </p>
          <p className="mt-1.5 text-sm font-medium leading-6 text-[#31403e]">
            {hasCurrent ? (assignment.currentLocation || `${Number(assignment.currentLat).toFixed(4)}, ${Number(assignment.currentLng).toFixed(4)}`) : "Not updated yet"}
          </p>
          {hasCurrent ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs">
              {currentMap && (
                <a href={currentMap} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#2f5d57] hover:underline">
                  View on map <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {assignment.currentLat != null && assignment.currentLng != null && (
                <span className="text-[#7a8683]">{Number(assignment.currentLat).toFixed(4)}, {Number(assignment.currentLng).toFixed(4)}</span>
              )}
              <span className="text-[#7a8683]">Updated {fmtDateTime(assignment.locationUpdatedAt)}</span>
            </div>
          ) : (
            <p className="mt-1.5 text-xs text-[#7a8683]">Record where this staff member is working right now.</p>
          )}
        </div>
      </div>

      {assignment.notes && !editorOpen && (
        <p className="mt-3 rounded-xl border border-[#eee8e0] px-3 py-2 text-xs leading-6 text-[#5f6d6a]">
          <span className="font-semibold text-[#31403e]">Notes:</span> {assignment.notes}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <select
          aria-label={`Update status for ${name}`}
          className="h-9 rounded-lg border border-[#d9d3ca] bg-white px-2.5 text-sm text-[#2f3a38]"
          value={statusValue}
          disabled={savingStatus}
          onChange={(e) => void updateStatus(e.target.value)}
        >
          {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <Button type="button" size="sm" variant={editorOpen ? "secondary" : "default"} onClick={openEditor}>
          <Crosshair className="h-3.5 w-3.5" /> {editorOpen ? "Close location form" : "Update location"}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => onReport(staffId)}>
          <FileText className="h-3.5 w-3.5" /> Report
        </Button>
        {history.length > 0 && (
          <button type="button" onClick={() => setHistoryOpen((v) => !v)} className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-[#2f5d57] hover:underline">
            {historyOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />} History ({history.length})
          </button>
        )}
      </div>

      {editorOpen && (
        <form onSubmit={saveLocation} className="mt-4 space-y-3 rounded-xl border border-[#dfe5e1] bg-[#f7faf8] p-4">
          {formError && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{formError}</p>}
          <div className="space-y-1.5">
            <Label htmlFor={`loc-${assignment.id}`} className="text-xs">Current location description</Label>
            <Input id={`loc-${assignment.id}`} placeholder="e.g. Client residence, Victoria Island, Lagos" value={locationLabel} onChange={(e) => setLocationLabel(e.target.value)} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`lat-${assignment.id}`} className="text-xs">Latitude (optional)</Label>
              <Input id={`lat-${assignment.id}`} inputMode="decimal" placeholder="6.4281" value={lat} onChange={(e) => setLat(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`lng-${assignment.id}`} className="text-xs">Longitude (optional)</Label>
              <Input id={`lng-${assignment.id}`} inputMode="decimal" placeholder="3.4219" value={lng} onChange={(e) => setLng(e.target.value)} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="outline" onClick={captureLocation} disabled={geoBusy}>
              {geoBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Crosshair className="h-3.5 w-3.5" />} Use current GPS location
            </Button>
            {accuracy && <span className="text-[11px] text-[#7a8683]">Accuracy ±{accuracy} m</span>}
          </div>
          {geoMessage && <p className="text-xs leading-5 text-[#5f6d6a]">{geoMessage}</p>}
          <div className="space-y-1.5">
            <Label htmlFor={`notes-${assignment.id}`} className="text-xs">Staff notes (optional)</Label>
            <Textarea id={`notes-${assignment.id}`} rows={2} maxLength={2000} placeholder="Anything to remember about this staff member today." value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" size="sm" variant="ghost" onClick={() => setEditorOpen(false)} disabled={savingLocation}>Cancel</Button>
            <Button type="submit" size="sm" disabled={savingLocation}>
              {savingLocation ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />} Save location
            </Button>
          </div>
        </form>
      )}

      {historyOpen && history.length > 0 && (
        <div className="mt-4 space-y-2 rounded-xl border border-[#eee8e0] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Location history</p>
          <ul className="space-y-2">
            {history.map((h, index) => (
              <li key={h.id || index} className="flex flex-wrap items-start justify-between gap-2 text-xs text-[#5f6d6a]">
                <span className="min-w-0 leading-5">
                  {h.locationLabel || (h.latitude != null && h.longitude != null ? `${Number(h.latitude).toFixed(4)}, ${Number(h.longitude).toFixed(4)}` : "Location recorded")}
                  {h.latitude != null && h.longitude != null && h.locationLabel && (
                    <span className="ml-1 text-[#9aa5a2]">({Number(h.latitude).toFixed(4)}, {Number(h.longitude).toFixed(4)})</span>
                  )}
                </span>
                <span className="flex-none text-[#9aa5a2]">{fmtDateTime(h.recordedAt)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
