"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import {
  AlertCircle, CalendarDays, CheckCircle2, Loader2, Mail, MapPin, Pencil, Phone, Plus,
  RefreshCw, Trash2, UserRound, Users, X,
} from "lucide-react";

type Client = {
  id: string;
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  roles?: string[];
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

type Allocation = {
  id: string;
  clientUserId: string;
  employeeId: string;
  clientName?: string;
  clientEmail?: string;
  staffName?: string;
  staffJobTitle?: string;
  staffCode?: string;
  staffPhone?: string;
  staffEmail?: string;
  staffStatus?: string;
  position?: string | null;
  workLocation?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  status?: string | null;
  notes?: string | null;
  createdAt?: string | null;
};

type Bundle = {
  configured: boolean;
  clients: Client[];
  employees: Employee[];
  allocations: Allocation[];
};

const ALLOCATION_STATUSES = [
  { value: "active", label: "Active" },
  { value: "on_duty", label: "On duty" },
  { value: "off_duty", label: "Off duty" },
  { value: "on_leave", label: "On leave" },
  { value: "completed", label: "Completed" },
  { value: "ended", label: "Ended" },
  { value: "inactive", label: "Inactive" },
];

const INACTIVE = ["completed", "ended", "inactive"];

const selectClass =
  "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

function text(value: unknown) {
  return value == null || value === "" ? "—" : String(value);
}

function fmtDate(value: unknown) {
  if (!value) return "—";
  const raw = String(value);
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00Z` : raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function dateInput(value: unknown) {
  if (!value) return "";
  return String(value).slice(0, 10);
}

export default function ClientAllocationsClient() {
  const [data, setData] = useState<Bundle>({ configured: true, clients: [], employees: [], allocations: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [creating, setCreating] = useState(false);
  const [savingId, setSavingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [form, setForm] = useState({
    clientUserId: "",
    employeeId: "",
    position: "",
    workLocation: "",
    startDate: "",
    endDate: "",
    notes: "",
  });

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetch("/api/admin/client-allocations", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not load client allocations.");
      setData({
        configured: json.configured !== false,
        clients: Array.isArray(json.clients) ? json.clients : [],
        employees: Array.isArray(json.employees) ? json.employees : [],
        allocations: Array.isArray(json.allocations) ? json.allocations : [],
      });
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load client allocations.");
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

  const activeCount = useMemo(
    () => data.allocations.filter((a) => !INACTIVE.includes(String(a.status || "active"))).length,
    [data.allocations],
  );

  const filtered = useMemo(
    () =>
      data.allocations.filter(
        (a) => statusFilter === "all" || String(a.status || "active") === statusFilter,
      ),
    [data.allocations, statusFilter],
  );

  const allocatedEmployeeIds = useMemo(
    () =>
      new Set(
        data.allocations
          .filter((a) => !INACTIVE.includes(String(a.status || "active")))
          .map((a) => String(a.employeeId)),
      ),
    [data.allocations],
  );

  async function createAllocation(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!form.clientUserId) {
      setError("Select a client account.");
      return;
    }
    if (!form.employeeId) {
      setError("Select a staff member to allocate.");
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/admin/client-allocations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not allocate the staff member.");
      const staff = data.employees.find((emp) => emp.id === form.employeeId);
      const client = data.clients.find((c) => c.id === form.clientUserId);
      setNotice(
        `${staff?.fullName || "Staff member"} was allocated to ${client?.fullName || client?.email || "the client"}.`,
      );
      setForm({ clientUserId: "", employeeId: "", position: "", workLocation: "", startDate: "", endDate: "", notes: "" });
      await load(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not allocate the staff member.");
    } finally {
      setCreating(false);
    }
  }

  async function saveAllocation(id: string, patch: Record<string, unknown>, message: string) {
    setSavingId(id);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/client-allocations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not update the allocation.");
      setNotice(message);
      await load(true);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the allocation.");
      return false;
    } finally {
      setSavingId("");
    }
  }

  async function deleteAllocation(allocation: Allocation) {
    if (!window.confirm(`Remove the allocation of ${allocation.staffName || "this staff member"}?`)) return;
    setDeletingId(allocation.id);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/client-allocations?id=${encodeURIComponent(allocation.id)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not remove the allocation.");
      setNotice(`${allocation.staffName || "Staff member"} was removed from ${allocation.clientName || "the client"}.`);
      await load(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove the allocation.");
    } finally {
      setDeletingId("");
    }
  }

  return (
    <DashboardShell
      title="Client Staff Allocations"
      description="Allocate staff to client accounts so clients can see and manage their allocated staff, and update or end allocations as needs change."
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
        {notice && (
          <div className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none" /> <span>{notice}</span>
          </div>
        )}
        {!data.configured && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">
            Supabase is not configured, so client allocations are unavailable on this deployment.
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Client accounts</p>
            <p className="mt-2 font-display text-3xl text-[#243332]">{data.clients.length}</p>
          </div>
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Employees</p>
            <p className="mt-2 font-display text-3xl text-[#243332]">{data.employees.length}</p>
          </div>
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Active allocations</p>
            <p className="mt-2 font-display text-3xl text-[#243332]">{activeCount}</p>
          </div>
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Total allocations</p>
            <p className="mt-2 font-display text-3xl text-[#243332]">{data.allocations.length}</p>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
          <form onSubmit={createAllocation} className="h-fit rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <div className="flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#2f5d57]" />
              <h2 className="font-display text-2xl text-[#243332]">Allocate staff to a client</h2>
            </div>
            <p className="mt-1 text-sm leading-6 text-[#6a7a77]">
              The client will see the allocated staff member on their client dashboard. One staff member can only have
              one active client allocation at a time.
            </p>

            {data.clients.length === 0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">
                No client accounts yet. Create a user with the client role from{" "}
                <a href="/dashboard/users" className="font-medium underline">User Management</a> first.
              </div>
            )}
            {data.employees.length === 0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">
                No employee records yet. Add employees from{" "}
                <a href="/dashboard/employees" className="font-medium underline">Employee Management</a> first.
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="alloc-client">Client account</Label>
                <select
                  id="alloc-client"
                  className={selectClass}
                  value={form.clientUserId}
                  onChange={(e) => setForm({ ...form, clientUserId: e.target.value })}
                  required
                >
                  <option value="">Select client</option>
                  {data.clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName || c.email || "Client"} — {c.email}
                      {(c.roles ?? []).some((r) => r !== "client") ? ` (${(c.roles ?? []).join(", ")})` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="alloc-employee">Staff member</Label>
                <select
                  id="alloc-employee"
                  className={selectClass}
                  value={form.employeeId}
                  onChange={(e) => {
                    const id = e.target.value;
                    const emp = data.employees.find((x) => x.id === id);
                    setForm({
                      ...form,
                      employeeId: id,
                      position: form.position || emp?.jobTitle || "",
                      workLocation: form.workLocation || "",
                    });
                  }}
                  required
                >
                  <option value="">Select staff member</option>
                  {data.employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.fullName || emp.email || "Staff member"}
                      {emp.jobTitle ? ` — ${emp.jobTitle}` : ""}
                      {emp.employeeCode ? ` (${emp.employeeCode})` : ""}
                      {allocatedEmployeeIds.has(emp.id) ? " · already allocated" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="alloc-position">Position / role</Label>
                  <Input
                    id="alloc-position"
                    maxLength={160}
                    placeholder="e.g. Live-in nanny"
                    value={form.position}
                    onChange={(e) => setForm({ ...form, position: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="alloc-location">Work location</Label>
                  <Input
                    id="alloc-location"
                    maxLength={300}
                    placeholder="e.g. Lekki Phase 1, Lagos"
                    value={form.workLocation}
                    onChange={(e) => setForm({ ...form, workLocation: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="alloc-start">Start date</Label>
                  <Input
                    id="alloc-start"
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="alloc-end">End date (optional)</Label>
                  <Input
                    id="alloc-end"
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="alloc-notes">Notes for the client (optional)</Label>
                <Textarea
                  id="alloc-notes"
                  rows={3}
                  maxLength={2000}
                  placeholder="Working hours, duties, or anything the client should know..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
              <Button type="submit" disabled={creating || !data.clients.length || !data.employees.length} className="w-full">
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Allocate staff
              </Button>
            </div>
          </form>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl text-[#243332]">Allocations</h2>
              <select
                aria-label="Filter allocations by status"
                className="h-9 rounded-lg border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38]"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All statuses ({data.allocations.length})</option>
                {ALLOCATION_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label} ({data.allocations.filter((a) => String(a.status || "active") === s.value).length})
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-[#e6e0d8] bg-white p-10 text-center text-sm text-[#7a8683]">
                <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading allocations...</span>
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#d9d3ca] bg-white p-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f1eeea] text-[#5f6d6a]">
                  <Users className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#243332]">
                  {data.allocations.length === 0 ? "No staff allocated to clients yet" : "No allocations match this filter"}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#6a7a77]">
                  {data.allocations.length === 0
                    ? "Use the form to allocate an employee to a client account. The client will see them on their dashboard."
                    : "Choose another status filter to see the rest of the allocations."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((a) => (
                  <AllocationCard
                    key={a.id}
                    allocation={a}
                    saving={savingId === a.id}
                    deleting={deletingId === a.id}
                    onSave={saveAllocation}
                    onDelete={deleteAllocation}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

function AllocationCard({
  allocation,
  saving,
  deleting,
  onSave,
  onDelete,
}: {
  allocation: Allocation;
  saving: boolean;
  deleting: boolean;
  onSave: (id: string, patch: Record<string, unknown>, message: string) => Promise<boolean>;
  onDelete: (allocation: Allocation) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);
  const status = pendingStatus ?? String(allocation.status || "active");
  const [form, setForm] = useState({
    position: allocation.position || "",
    workLocation: allocation.workLocation || "",
    startDate: dateInput(allocation.startDate),
    endDate: dateInput(allocation.endDate),
    notes: allocation.notes || "",
  });

  function openEditor() {
    if (!editing) {
      setForm({
        position: allocation.position || "",
        workLocation: allocation.workLocation || "",
        startDate: dateInput(allocation.startDate),
        endDate: dateInput(allocation.endDate),
        notes: allocation.notes || "",
      });
    }
    setEditing((v) => !v);
  }

  async function changeStatus(next: string) {
    setPendingStatus(next);
    await onSave(
      allocation.id,
      { status: next },
      `${allocation.staffName || "Staff member"} allocation is now marked ${next.replace(/_/g, " ")}.`,
    );
    setPendingStatus(null);
  }

  async function saveDetails(e: React.FormEvent) {
    e.preventDefault();
    const ok = await onSave(
      allocation.id,
      {
        position: form.position,
        workLocation: form.workLocation,
        startDate: form.startDate,
        endDate: form.endDate,
        notes: form.notes,
      },
      `Allocation details for ${allocation.staffName || "staff member"} were updated.`,
    );
    if (ok) setEditing(false);
  }

  const inactive = INACTIVE.includes(String(allocation.status || "active"));

  return (
    <article className={`rounded-2xl border bg-white p-5 ${inactive ? "border-[#eee8e0] opacity-85" : "border-[#e6e0d8]"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#e7efed] text-[#2f5d57]">
            <UserRound className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-display text-xl text-[#243332]">{allocation.staffName || "Staff member"}</h3>
            <p className="text-sm text-[#5f6d6a]">
              {[allocation.staffJobTitle, allocation.staffCode].filter(Boolean).join(" · ") || "Employee"}
            </p>
            <p className="mt-1 text-xs text-[#7a8683]">
              Allocated to <span className="font-medium text-[#31403e]">{allocation.clientName || "Client"}</span>
              {allocation.clientEmail ? ` · ${allocation.clientEmail}` : ""}
            </p>
          </div>
        </div>
        <StatusPill value={allocation.status || "active"} />
      </div>

      <dl className="mt-4 grid gap-3 rounded-xl border border-[#eee8e0] bg-[#fcfaf7] p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8a9592]">Position</dt>
          <dd className="mt-1 text-[#2f3a38]">{text(allocation.position)}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8a9592]">Work location</dt>
          <dd className="mt-1 flex items-start gap-1.5 text-[#2f3a38]">
            <MapPin className="mt-0.5 h-3.5 w-3.5 flex-none text-[#4f7f76]" /> {text(allocation.workLocation)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8a9592]">Start date</dt>
          <dd className="mt-1 flex items-center gap-1.5 text-[#2f3a38]">
            <CalendarDays className="h-3.5 w-3.5 flex-none text-[#4f7f76]" /> {fmtDate(allocation.startDate)}
            {allocation.endDate ? <span className="text-xs text-[#8a9592]">→ {fmtDate(allocation.endDate)}</span> : null}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8a9592]">Staff contact</dt>
          <dd className="mt-1 space-y-0.5 text-xs text-[#2f3a38]">
            {allocation.staffPhone ? (
              <span className="flex items-center gap-1.5"><Phone className="h-3 w-3 text-[#4f7f76]" /> {allocation.staffPhone}</span>
            ) : null}
            {allocation.staffEmail ? (
              <span className="flex items-center gap-1.5"><Mail className="h-3 w-3 text-[#4f7f76]" /> {allocation.staffEmail}</span>
            ) : null}
            {!allocation.staffPhone && !allocation.staffEmail ? "—" : null}
          </dd>
        </div>
      </dl>

      {allocation.notes && (
        <p className="mt-3 whitespace-pre-wrap rounded-xl border border-[#e6e0d8] p-3 text-sm leading-7 text-[#4d5b59]">
          {allocation.notes}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor={`alloc-status-${allocation.id}`} className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7a8683]">
            Status
          </label>
          <select
            id={`alloc-status-${allocation.id}`}
            className="h-9 rounded-lg border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38]"
            value={status}
            disabled={saving}
            onChange={(e) => void changeStatus(e.target.value)}
          >
            {ALLOCATION_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" variant="outline" onClick={openEditor}>
            {editing ? <X className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />} {editing ? "Close" : "Edit details"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="text-[#a44f4f] hover:text-[#8a3a3a]"
            disabled={deleting || saving}
            onClick={() => void onDelete(allocation)}
          >
            {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} Remove
          </Button>
        </div>
      </div>

      {editing && (
        <form onSubmit={saveDetails} className="mt-4 space-y-4 rounded-xl border border-[#e1dccf] bg-[#fbf9f6] p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`alloc-pos-${allocation.id}`}>Position / role</Label>
              <Input
                id={`alloc-pos-${allocation.id}`}
                maxLength={160}
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`alloc-loc-${allocation.id}`}>Work location</Label>
              <Input
                id={`alloc-loc-${allocation.id}`}
                maxLength={300}
                value={form.workLocation}
                onChange={(e) => setForm({ ...form, workLocation: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`alloc-start-${allocation.id}`}>Start date</Label>
              <Input
                id={`alloc-start-${allocation.id}`}
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`alloc-end-${allocation.id}`}>End date</Label>
              <Input
                id={`alloc-end-${allocation.id}`}
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor={`alloc-notes-${allocation.id}`}>Notes for the client</Label>
            <Textarea
              id={`alloc-notes-${allocation.id}`}
              rows={3}
              maxLength={2000}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Save changes
            </Button>
          </div>
        </form>
      )}
    </article>
  );
}
