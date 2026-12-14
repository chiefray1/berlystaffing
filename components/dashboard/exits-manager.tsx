"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, DoorOpen, Loader2, Plus, Trash2 } from "lucide-react";

type Row = Record<string, unknown>;

const selectClass =
  "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

const EXIT_TYPES = ["Resignation", "Termination", "Retirement", "End of contract", "Redundancy", "Other"];

const DEFAULT_TASKS = [
  "Return company property and access cards",
  "Complete handover notes and file transfer",
  "Knowledge transfer to the team",
  "Final timesheet and leave balance review",
  "Complete exit interview",
  "Clear outstanding advances or loans",
  "Revoke system and email access",
];

function text(value: unknown) {
  return value == null || value === "" ? "—" : String(value);
}

export function ExitsManager() {
  const [exits, setExits] = useState<Row[]>([]);
  const [tasks, setTasks] = useState<Row[]>([]);
  const [employees, setEmployees] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedExit, setSelectedExit] = useState<string>("all");
  const [form, setForm] = useState({
    employeeId: "", employeeName: "", exitType: "Resignation", exitDate: new Date().toISOString().slice(0, 10),
    reason: "", notes: "", createTasks: true,
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [exitRes, taskRes, employeeRes] = await Promise.all([
        fetch("/api/admin/employee_exits", { cache: "no-store" }),
        fetch("/api/admin/employee_exit_tasks", { cache: "no-store" }),
        fetch("/api/admin/employees", { cache: "no-store" }),
      ]);
      const [exitData, taskData, employeeData] = await Promise.all([exitRes.json(), taskRes.json(), employeeRes.json()]);
      if (!exitRes.ok) throw new Error(exitData.error || "Could not load exits.");
      setExits(exitData.items || []);
      setTasks(taskRes.ok ? taskData.items || [] : []);
      setEmployees(employeeRes.ok ? employeeData.items || [] : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load exit records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void (async () => { await load(); })(); }, [load]);

  async function createExit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.employeeName) {
      setError("Choose an employee or enter their name.");
      return;
    }
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/admin/employee_exits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: form.employeeId || null,
          employeeName: form.employeeName,
          exitType: form.exitType,
          exitDate: form.exitDate,
          reason: form.reason,
          notes: form.notes,
          status: "in_progress",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create the exit record.");
      const exitId = data.item?.id;
      if (form.createTasks && exitId) {
        await Promise.all(DEFAULT_TASKS.map((task) =>
          fetch("/api/admin/employee_exit_tasks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ exitId, task, status: "pending" }),
          })
        ));
      }
      setSuccess("Exit record created with a clearance checklist.");
      setShowForm(false);
      setForm({ employeeId: "", employeeName: "", exitType: "Resignation", exitDate: new Date().toISOString().slice(0, 10), reason: "", notes: "", createTasks: true });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the exit record.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleTask(task: Row) {
    const next = String(task.status) === "completed" ? "pending" : "completed";
    setBusy(true);
    try {
      const res = await fetch("/api/admin/employee_exit_tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: task.id, status: next }),
      });
      if (!res.ok) throw new Error("Could not update the clearance task.");
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: next } : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the clearance task.");
    } finally {
      setBusy(false);
    }
  }

  async function completeExit(row: Row) {
    if (!window.confirm("Mark this exit as completed? This also updates the employee's employment status and cannot be undone.")) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/employee_exits", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, status: "completed" }),
      });
      if (!res.ok) throw new Error("Could not complete the exit record.");
      const employeeStatus = String(row.exitType || "").toLowerCase().includes("retire")
        ? "retired"
        : String(row.exitType || "").toLowerCase().includes("terminat")
          ? "terminated"
          : "resigned";
      if (row.employeeId) {
        await fetch("/api/admin/employees", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: row.employeeId, status: employeeStatus }),
        });
      }
      setSuccess("Exit completed and employee status updated.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete the exit record.");
    } finally {
      setBusy(false);
    }
  }

  async function removeExit(row: Row) {
    if (!window.confirm("Delete this exit record and its clearance tasks?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/employee_exits?id=${row.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not delete the exit record.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the exit record.");
    } finally {
      setBusy(false);
    }
  }

  const stats = useMemo(() => {
    const count = (status: string) => exits.filter((e) => String(e.status) === status).length;
    return {
      total: exits.length,
      inProgress: count("in_progress") + count("clearance"),
      completed: count("completed"),
      retirement: exits.filter((e) => String(e.exitType).toLowerCase().includes("retire")).length,
    };
  }, [exits]);

  const visibleTasks = selectedExit === "all" ? tasks : tasks.filter((t) => String(t.exitId) === selectedExit);
  const exitRows = [...exits].sort((a, b) => String(b.createdAt || b.created_at || "").localeCompare(String(a.createdAt || a.created_at || "")));

  return (
    <DashboardShell
      title="Employee Exits & Clearance"
      description="Manage resignations, terminations, retirements, handover, and final clearance. Completing an exit requires a deliberate human action and updates the employee's status."
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total exit records", value: stats.total, icon: DoorOpen, tone: "" },
            { label: "In progress / clearance", value: stats.inProgress, icon: Loader2, tone: "text-amber-700" },
            { label: "Completed exits", value: stats.completed, icon: CheckCircle2, tone: "text-green-700" },
            { label: "Retirements tracked", value: stats.retirement, icon: DoorOpen, tone: "text-[#2f5d57]" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-[#6a7a77]">{s.label}</p>
                <s.icon className={`h-4 w-4 ${s.tone || "text-[#7a8a86]"}`} />
              </div>
              <p className="mt-1 font-display text-3xl text-[#223332]">{s.value}</p>
            </div>
          ))}
        </div>

        {error && <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        {success && <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{success}</div>}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Label htmlFor="exitFilter" className="text-sm text-[#6a7a77]">Clearance checklist for</Label>
            <select id="exitFilter" className={selectClass + " w-auto"} value={selectedExit} onChange={(e) => setSelectedExit(e.target.value)}>
              <option value="all">All exits</option>
              {exitRows.map((row) => <option key={String(row.id)} value={String(row.id)}>{text(row.employeeName)} — {text(row.exitType)}</option>)}
            </select>
          </div>
          <Button onClick={() => setShowForm((v) => !v)}><Plus className="h-4 w-4" /> {showForm ? "Close form" : "Record an exit"}</Button>
        </div>

        {showForm && (
          <form onSubmit={createExit} className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <h2 className="text-lg font-semibold text-[#243332]">Record an employee exit</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="employeeId">Employee</Label>
                <select
                  id="employeeId"
                  className={selectClass}
                  value={form.employeeId}
                  onChange={(e) => {
                    const employee = employees.find((emp) => String(emp.id) === e.target.value);
                    setForm({ ...form, employeeId: e.target.value, employeeName: employee ? String(employee.fullName || employee.full_name || "") : "" });
                  }}
                >
                  <option value="">Choose an employee</option>
                  {employees.map((emp) => (
                    <option key={String(emp.id)} value={String(emp.id)}>{String(emp.fullName || emp.full_name || "Unnamed employee")}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="employeeName">Employee name (if not listed)</Label>
                <Input id="employeeName" value={form.employeeName} onChange={(e) => setForm({ ...form, employeeName: e.target.value })} placeholder="Full name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="exitType">Exit type</Label>
                <select id="exitType" className={selectClass} value={form.exitType} onChange={(e) => setForm({ ...form, exitType: e.target.value })}>
                  {EXIT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="exitDate">Exit date</Label>
                <Input id="exitDate" type="date" value={form.exitDate} onChange={(e) => setForm({ ...form, exitDate: e.target.value })} />
              </div>
            </div>
            <div className="mt-5 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="reason">Reason / notes for the record</Label>
                <Textarea id="reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Document the reason and any relevant context. Do not record sensitive information beyond what is necessary." />
              </div>
              <label className="flex items-start gap-3 rounded-xl bg-[#f7f4ef] p-4 text-sm text-[#556564]">
                <input type="checkbox" checked={form.createTasks} onChange={(e) => setForm({ ...form, createTasks: e.target.checked })} className="mt-1" />
                <span>Create the standard clearance checklist (property, handover, exit interview, access revocation).</span>
              </label>
            </div>
            <div className="mt-5 flex gap-3">
              <Button type="submit" disabled={busy}>{busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : "Create exit record"}</Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </form>
        )}

        <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <h2 className="text-lg font-semibold text-[#243332]">Exit register</h2>
            <div className="mt-4 space-y-3">
              {loading ? (
                <p className="py-8 text-center text-sm text-[#7a8683]"><Loader2 className="mx-auto mb-2 h-4 w-4 animate-spin" /> Loading exits...</p>
              ) : exitRows.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#7a8683]">No exit records yet. Record a resignation, termination, or retirement to begin clearance.</p>
              ) : exitRows.map((row) => {
                const status = String(row.status || "in_progress");
                const rowTasks = tasks.filter((t) => String(t.exitId) === String(row.id));
                const done = rowTasks.filter((t) => String(t.status) === "completed").length;
                return (
                  <div key={String(row.id)} className="rounded-xl border border-[#eee8e0] p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-[#2f3a38]">{text(row.employeeName)}</p>
                          <StatusPill value={status} />
                          <Badge className="bg-[#f4f1ec] text-[10px] text-[#556564]">{text(row.exitType)}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-[#7a8683]">
                          Exit date {text(row.exitDate)} {row.reason ? `· ${text(row.reason)}` : ""}
                        </p>
                        {rowTasks.length > 0 && <p className="mt-1 text-xs text-[#8a9693]">Clearance: {done}/{rowTasks.length} tasks complete</p>}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {status !== "completed" && (
                          <Button size="sm" variant="outline" disabled={busy} onClick={() => void completeExit(row)}>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Complete exit
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" disabled={busy} onClick={() => void removeExit(row)} aria-label="Delete exit record">
                          <Trash2 className="h-4 w-4 text-[#a05b4f]" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <h2 className="text-lg font-semibold text-[#243332]">Clearance checklist</h2>
            <p className="mt-1 text-sm text-[#6a7a77]">Tick items as they are completed. Changes save immediately.</p>
            <div className="mt-4 space-y-2">
              {visibleTasks.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#7a8683]">No clearance tasks found. Create an exit record with the checklist enabled.</p>
              ) : visibleTasks.map((task) => {
                const done = String(task.status) === "completed";
                return (
                  <button
                    key={String(task.id)}
                    type="button"
                    disabled={busy}
                    onClick={() => void toggleTask(task)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition ${done ? "border-green-200 bg-green-50/60 text-[#4d6a62]" : "border-[#eee8e0] text-[#556564] hover:border-[#cfdad6]"}`}
                  >
                    <span className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full border ${done ? "border-green-600 bg-green-600 text-white" : "border-[#c9c2b9] bg-white"}`}>
                      {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
                    </span>
                    <span className={done ? "line-through" : ""}>{text(task.task)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
