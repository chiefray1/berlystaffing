"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import {
  AlertCircle, CheckCircle2, ClipboardCheck, ExternalLink, FileText, Loader2, MapPin,
  MapPinned, Navigation, Pencil, Plus, RefreshCw, Trash2, UserPlus, UserRoundCog, Users, X,
} from "lucide-react";

type Manager = {
  id: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  isActive: boolean;
  createdAt: string | null;
  roles: string[];
  assignedCount: number;
  reportsCount: number;
  pendingReports: number;
};

type Employee = {
  id: string;
  fullName?: string | null;
  jobTitle?: string | null;
  department?: string | null;
  employeeCode?: string | null;
  phone?: string | null;
  email?: string | null;
  status?: string | null;
};

type Assignment = {
  id: string;
  managerId: string;
  staffId: string;
  managerName: string;
  managerEmail: string;
  staffName: string;
  staffJobTitle: string;
  staffPhone: string;
  staffEmail: string;
  staffCode: string;
  staffStatus: string;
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
};

type Bundle = {
  configured: boolean;
  managers: Manager[];
  employees: Employee[];
  assignments: Assignment[];
  pendingReports: number;
  totalReports: number;
};

const ASSIGNMENT_STATUSES = [
  { value: "active", label: "Active" },
  { value: "on_duty", label: "On duty" },
  { value: "off_duty", label: "Off duty" },
  { value: "on_leave", label: "On leave" },
  { value: "completed", label: "Completed" },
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

function mapUrl(label: string | null | undefined, lat: number | null | undefined, lng: number | null | undefined) {
  if (lat != null && lng != null) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
  if (label) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(label)}`;
  return null;
}

export default function Page() {
  const [data, setData] = useState<Bundle>({
    configured: true, managers: [], employees: [], assignments: [], pendingReports: 0, totalReports: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  const [managerForm, setManagerForm] = useState({ fullName: "", email: "", phone: "", password: "" });
  const [assignForm, setAssignForm] = useState({
    managerId: "", staffId: "", assignedLocation: "", assignedLat: "", assignedLng: "", notes: "",
  });
  const [managerFilter, setManagerFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/managers", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not load managers.");
      setData({
        configured: json.configured !== false,
        managers: Array.isArray(json.managers) ? json.managers : [],
        employees: Array.isArray(json.employees) ? json.employees : [],
        assignments: Array.isArray(json.assignments) ? json.assignments : [],
        pendingReports: Number(json.pendingReports || 0),
        totalReports: Number(json.totalReports || 0),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load managers.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void (async () => { await load(); })(); }, [load]);

  const flash = useCallback((message?: string) => {
    if (message) setNotice(message);
    setError("");
  }, []);

  const activeManagers = useMemo(() => data.managers.filter((m) => m.isActive), [data.managers]);
  const activeAssignments = useMemo(
    () => data.assignments.filter((a) => !["completed", "ended", "inactive"].includes(String(a.status || "active"))),
    [data.assignments],
  );
  const trackedCount = useMemo(
    () => data.assignments.filter((a) => a.currentLocation || (a.currentLat != null && a.currentLng != null)).length,
    [data.assignments],
  );
  const filteredAssignments = useMemo(
    () =>
      data.assignments.filter((a) => {
        const managerOk = managerFilter === "all" || a.managerId === managerFilter;
        const statusOk = statusFilter === "all" || String(a.status || "active") === statusFilter;
        return managerOk && statusOk;
      }),
    [data.assignments, managerFilter, statusFilter],
  );

  async function createManager(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    setError("");
    try {
      const res = await fetch("/api/admin/managers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(managerForm),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not create the manager account.");
      const name = managerForm.fullName;
      setManagerForm({ fullName: "", email: "", phone: "", password: "" });
      setNotice(`Manager account created for ${name}. They can now sign in at /managers.`);
      await load(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the manager account.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleManager(manager: Manager) {
    setSaving(true);
    setNotice("");
    setError("");
    try {
      const res = await fetch("/api/admin/managers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: manager.id, isActive: !manager.isActive }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not update the manager account.");
      setNotice(`${manager.fullName || manager.email} has been ${manager.isActive ? "deactivated" : "reactivated"}.`);
      await load(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the manager account.");
    } finally {
      setSaving(false);
    }
  }

  async function assignStaff(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    setError("");
    try {
      const res = await fetch("/api/admin/manager-assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(assignForm),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not assign the staff member.");
      setAssignForm({ managerId: assignForm.managerId, staffId: "", assignedLocation: "", assignedLat: "", assignedLng: "", notes: "" });
      setNotice("Staff member assigned. The manager has been notified and can track them from /managers.");
      await load(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not assign the staff member.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell
      title="Managers & Field Assignments"
      description="Create manager accounts, assign staff with their assigned location, and monitor staff locations in real time."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/staff-map"><MapPinned className="h-4 w-4" /> Staff map</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/manager-reports"><ClipboardCheck className="h-4 w-4" /> Manager reports {data.pendingReports > 0 && <span className="rounded-full bg-[#ffe5e1] px-2 text-xs text-[#b3261e]">{data.pendingReports}</span>}</Link>
          </Button>
          <Button variant="outline" size="sm" onClick={() => void load(true)} disabled={refreshing || loading}>
            {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Refresh
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {!loading && !data.configured && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">
            <AlertCircle className="mt-1 h-4 w-4 flex-none" />
            <span>
              Supabase is not configured on this deployment, so creating manager accounts and assigning staff are
              disabled. Add <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and{" "}
              <code className="font-mono text-xs">SUPABASE_SERVICE_ROLE_KEY</code> to the deployment environment
              variables, then redeploy.
            </span>
          </div>
        )}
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

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={<UserRoundCog className="h-4 w-4" />} label="Managers" value={data.managers.length} hint={`${activeManagers.length} active`} />
          <StatCard icon={<Users className="h-4 w-4" />} label="Assigned staff" value={activeAssignments.length} hint={`${data.assignments.length} assignments total`} />
          <StatCard icon={<Navigation className="h-4 w-4" />} label="Locations tracked" value={trackedCount} hint="Staff with a recorded current location" />
          <StatCard icon={<FileText className="h-4 w-4" />} label="Manager reports" value={data.totalReports} hint={`${data.pendingReports} awaiting review`} />
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <form onSubmit={createManager} className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-[#2f5d57]" />
              <h2 className="font-display text-2xl text-[#243332]">Add a manager</h2>
            </div>
            <p className="mt-1 text-sm leading-6 text-[#6a7a77]">Managers sign in at <span className="font-medium text-[#31403e]">/managers</span> to manage the staff you assign to them and send you reports.</p>
            <div className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="managerName">Full name</Label>
                  <Input id="managerName" required placeholder="e.g. Grace Okafor" value={managerForm.fullName} onChange={(e) => setManagerForm({ ...managerForm, fullName: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="managerPhone">Phone (optional)</Label>
                  <Input id="managerPhone" type="tel" placeholder="+234..." value={managerForm.phone} onChange={(e) => setManagerForm({ ...managerForm, phone: e.target.value })} />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="managerEmail">Email</Label>
                  <Input id="managerEmail" type="email" required placeholder="manager@example.com" value={managerForm.email} onChange={(e) => setManagerForm({ ...managerForm, email: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="managerPassword">Temporary password</Label>
                  <Input id="managerPassword" type="password" required minLength={8} placeholder="At least 8 characters" value={managerForm.password} onChange={(e) => setManagerForm({ ...managerForm, password: e.target.value })} />
                </div>
              </div>
              <Button type="submit" disabled={saving || !data.configured}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Create manager account
              </Button>
            </div>
          </form>

          <form onSubmit={assignStaff} className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#2f5d57]" />
              <h2 className="font-display text-2xl text-[#243332]">Assign staff to a manager</h2>
            </div>
            <p className="mt-1 text-sm leading-6 text-[#6a7a77]">Choose an employee and set their assigned location. Each staff member can have one active assignment.</p>
            <div className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="assignManager">Manager</Label>
                  <select id="assignManager" required className={selectClass} value={assignForm.managerId} onChange={(e) => setAssignForm({ ...assignForm, managerId: e.target.value })}>
                    <option value="">Select a manager</option>
                    {data.managers.map((m) => (
                      <option key={m.id} value={m.id} disabled={!m.isActive}>{m.fullName || m.email}{m.isActive ? "" : " (inactive)"}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assignStaff">Staff member</Label>
                  <select id="assignStaff" required className={selectClass} value={assignForm.staffId} onChange={(e) => setAssignForm({ ...assignForm, staffId: e.target.value })}>
                    <option value="">{data.employees.length ? "Select an employee" : "No employees found"}</option>
                    {data.employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.fullName || "Employee"}{emp.jobTitle ? ` — ${emp.jobTitle}` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="assignLocation">Assigned location</Label>
                <Input id="assignLocation" required placeholder="e.g. Client residence, Ikoyi, Lagos" value={assignForm.assignedLocation} onChange={(e) => setAssignForm({ ...assignForm, assignedLocation: e.target.value })} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="assignLat">Assigned latitude (optional)</Label>
                  <Input id="assignLat" inputMode="decimal" placeholder="6.4520" value={assignForm.assignedLat} onChange={(e) => setAssignForm({ ...assignForm, assignedLat: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assignLng">Assigned longitude (optional)</Label>
                  <Input id="assignLng" inputMode="decimal" placeholder="3.4350" value={assignForm.assignedLng} onChange={(e) => setAssignForm({ ...assignForm, assignedLng: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="assignNotes">Notes for the manager (optional)</Label>
                <Textarea id="assignNotes" rows={2} maxLength={2000} placeholder="Shift schedule, client preferences, special instructions." value={assignForm.notes} onChange={(e) => setAssignForm({ ...assignForm, notes: e.target.value })} />
              </div>
              <Button type="submit" disabled={saving || !data.configured || data.managers.length === 0 || data.employees.length === 0}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Assign staff
              </Button>
              {data.employees.length === 0 && (
                <p className="text-xs leading-5 text-[#7a8683]">
                  No employees exist yet. Add staff from the <Link href="/dashboard/employees" className="font-medium text-[#2f5d57] hover:underline">Employees</Link> page first, then assign them here.
                </p>
              )}
            </div>
          </form>
        </div>

        <section className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-[#243332]">Managers</h2>
              <p className="mt-1 text-sm text-[#6a7a77]">All accounts with the manager role. Deactivated managers cannot sign in.</p>
            </div>
          </div>
          {loading ? (
            <p className="py-8 text-center text-sm text-[#7a8683]"><Loader2 className="mr-2 inline h-4 w-4 animate-spin" /> Loading managers...</p>
          ) : data.managers.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#7a8683]">No managers yet. Create the first manager account above.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#eee8e0]">
              {data.managers.map((m) => (
                <div key={m.id} className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-[#2f3a38]">{m.fullName || m.email}</p>
                      <StatusPill value={m.isActive ? "active" : "inactive"} />
                    </div>
                    <p className="mt-1 truncate text-xs text-[#7a8683]">
                      {[m.email, m.phone].filter(Boolean).join(" · ") || "No contact details"}
                    </p>
                    <p className="mt-1 text-xs text-[#5f6d6a]">
                      {m.assignedCount} active staff · {m.reportsCount} reports{m.pendingReports > 0 ? ` (${m.pendingReports} pending)` : ""} · Joined {fmtDateTime(m.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/dashboard/manager-reports?manager=${encodeURIComponent(m.id)}`}><FileText className="h-3.5 w-3.5" /> Reports</Link>
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/dashboard/staff-map?manager=${encodeURIComponent(m.id)}`}><MapPinned className="h-3.5 w-3.5" /> Map</Link>
                    </Button>
                    <Button type="button" size="sm" variant={m.isActive ? "outline" : "default"} disabled={saving} onClick={() => void toggleManager(m)}>
                      {m.isActive ? "Deactivate" : "Reactivate"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-[#243332]">Staff assignments & locations</h2>
              <p className="mt-1 text-sm text-[#6a7a77]">Track each assigned staff member&apos;s assigned location and the latest current location recorded by their manager.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select aria-label="Filter by manager" className="h-9 rounded-lg border border-[#d9d3ca] bg-white px-2.5 text-sm text-[#2f3a38]" value={managerFilter} onChange={(e) => setManagerFilter(e.target.value)}>
                <option value="all">All managers</option>
                {data.managers.map((m) => <option key={m.id} value={m.id}>{m.fullName || m.email}</option>)}
              </select>
              <select aria-label="Filter by status" className="h-9 rounded-lg border border-[#d9d3ca] bg-white px-2.5 text-sm text-[#2f3a38]" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All statuses</option>
                {ASSIGNMENT_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-[#7a8683]"><Loader2 className="mr-2 inline h-4 w-4 animate-spin" /> Loading assignments...</p>
          ) : filteredAssignments.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#7a8683]">
              {data.assignments.length === 0 ? "No staff assigned yet. Use the form above to assign staff to a manager." : "No assignments match the selected filters."}
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {filteredAssignments.map((a) => (
                <AssignmentRow key={a.id} assignment={a} onChanged={async (msg) => { flash(msg); await load(true); }} onError={(msg) => { setNotice(""); setError(msg); }} />
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}

function StatCard({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: React.ReactNode; hint: string }) {
  return (
    <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
      <div className="flex items-center gap-2 text-[#2f5d57]">
        {icon}
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">{label}</span>
      </div>
      <div className="mt-3 font-display text-3xl text-[#243332]">{value}</div>
      <p className="mt-1 text-xs leading-5 text-[#7a8683]">{hint}</p>
    </div>
  );
}

function AssignmentRow({
  assignment: a,
  onChanged,
  onError,
}: {
  assignment: Assignment;
  onChanged: (message?: string) => Promise<void> | void;
  onError: (message: string) => void;
}) {
  const [status, setStatus] = useState(String(a.status || "active"));
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    assignedLocation: a.assignedLocation || "",
    assignedLat: a.assignedLat != null ? String(a.assignedLat) : "",
    assignedLng: a.assignedLng != null ? String(a.assignedLng) : "",
    notes: a.notes || "",
  });

  const assignedMap = mapUrl(a.assignedLocation, a.assignedLat, a.assignedLng);
  const currentMap = mapUrl(a.currentLocation, a.currentLat, a.currentLng);
  const hasCurrent = Boolean(a.currentLocation || (a.currentLat != null && a.currentLng != null));

  function openEdit() {
    if (!editing) {
      setForm({
        assignedLocation: a.assignedLocation || "",
        assignedLat: a.assignedLat != null ? String(a.assignedLat) : "",
        assignedLng: a.assignedLng != null ? String(a.assignedLng) : "",
        notes: a.notes || "",
      });
    }
    setEditing((v) => !v);
  }

  async function patch(payload: Record<string, unknown>, successMessage: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/manager-assignments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: a.id, ...payload }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not update the assignment.");
      await onChanged(successMessage);
      return true;
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not update the assignment.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function quickStatus(next: string) {
    const previous = status;
    setStatus(next);
    const ok = await patch({ status: next }, `${a.staffName} marked as ${ASSIGNMENT_STATUSES.find((s) => s.value === next)?.label || next}.`);
    if (!ok) setStatus(previous);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    const ok = await patch({ ...form, status }, `Assignment updated for ${a.staffName}.`);
    if (ok) setEditing(false);
  }

  async function remove() {
    if (!window.confirm(`Remove ${a.staffName} from ${a.managerName}? This cannot be undone.`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/manager-assignments?id=${encodeURIComponent(a.id)}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not remove the assignment.");
      await onChanged(`${a.staffName} was unassigned from ${a.managerName}.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not remove the assignment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="rounded-2xl border border-[#eee8e0] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-[#243332]">{a.staffName}</h3>
            <StatusPill value={String(status || "active")} />
            {a.staffStatus && <span className="text-[11px] text-[#7a8683]">Employee status: {a.staffStatus}</span>}
          </div>
          <p className="mt-0.5 text-xs text-[#7a8683]">
            {[a.staffJobTitle, a.staffCode, a.staffPhone].filter(Boolean).join(" · ") || "Staff member"}
          </p>
          <p className="mt-1 text-xs text-[#5f6d6a]">
            Managed by <span className="font-medium text-[#31403e]">{a.managerName}</span>{a.managerEmail ? ` (${a.managerEmail})` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={`Status for ${a.staffName}`}
            className="h-9 rounded-lg border border-[#d9d3ca] bg-white px-2.5 text-sm text-[#2f3a38]"
            value={status}
            disabled={busy}
            onChange={(e) => void quickStatus(e.target.value)}
          >
            {ASSIGNMENT_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <Button type="button" size="sm" variant="outline" onClick={openEdit} disabled={busy}>
            {editing ? <X className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />} {editing ? "Close" : "Edit"}
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => void remove()} disabled={busy} className="text-red-600">
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} Remove
          </Button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#eee8e0] bg-[#faf8f5] p-3">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7a8683]">
            <MapPin className="h-3.5 w-3.5 text-[#2f5d57]" /> Assigned location
          </p>
          <p className="mt-1.5 text-sm font-medium leading-6 text-[#31403e]">{text(a.assignedLocation)}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs">
            {a.assignedLat != null && a.assignedLng != null && <span className="text-[#7a8683]">{Number(a.assignedLat).toFixed(4)}, {Number(a.assignedLng).toFixed(4)}</span>}
            {assignedMap && <a href={assignedMap} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#2f5d57] hover:underline">Map <ExternalLink className="h-3 w-3" /></a>}
          </div>
        </div>
        <div className="rounded-xl border border-[#eee8e0] bg-[#faf8f5] p-3">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7a8683]">
            <Navigation className="h-3.5 w-3.5 text-[#2f5d57]" /> Current location (from manager)
          </p>
          <p className="mt-1.5 text-sm font-medium leading-6 text-[#31403e]">
            {hasCurrent ? (a.currentLocation || `${Number(a.currentLat).toFixed(4)}, ${Number(a.currentLng).toFixed(4)}`) : "Not recorded yet"}
          </p>
          {hasCurrent && (
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs">
              {a.currentLat != null && a.currentLng != null && <span className="text-[#7a8683]">{Number(a.currentLat).toFixed(4)}, {Number(a.currentLng).toFixed(4)}</span>}
              {currentMap && <a href={currentMap} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#2f5d57] hover:underline">Map <ExternalLink className="h-3 w-3" /></a>}
              <span className="text-[#7a8683]">Updated {fmtDateTime(a.locationUpdatedAt)}</span>
            </div>
          )}
        </div>
      </div>

      {a.notes && !editing && (
        <p className="mt-3 text-xs leading-6 text-[#5f6d6a]"><span className="font-semibold text-[#31403e]">Notes:</span> {a.notes}</p>
      )}

      {editing && (
        <form onSubmit={saveEdit} className="mt-4 space-y-3 rounded-xl border border-[#dfe5e1] bg-[#f7faf8] p-4">
          <div className="space-y-1.5">
            <Label htmlFor={`edit-location-${a.id}`} className="text-xs">Assigned location</Label>
            <Input id={`edit-location-${a.id}`} required value={form.assignedLocation} onChange={(e) => setForm({ ...form, assignedLocation: e.target.value })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`edit-lat-${a.id}`} className="text-xs">Assigned latitude</Label>
              <Input id={`edit-lat-${a.id}`} inputMode="decimal" placeholder="Optional" value={form.assignedLat} onChange={(e) => setForm({ ...form, assignedLat: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`edit-lng-${a.id}`} className="text-xs">Assigned longitude</Label>
              <Input id={`edit-lng-${a.id}`} inputMode="decimal" placeholder="Optional" value={form.assignedLng} onChange={(e) => setForm({ ...form, assignedLng: e.target.value })} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`edit-notes-${a.id}`} className="text-xs">Notes for the manager</Label>
            <Textarea id={`edit-notes-${a.id}`} rows={2} maxLength={2000} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)} disabled={busy}>Cancel</Button>
            <Button type="submit" size="sm" disabled={busy}>
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />} Save changes
            </Button>
          </div>
        </form>
      )}
    </article>
  );
}
