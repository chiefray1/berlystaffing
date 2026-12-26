"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DashboardShell } from "./shell";
import { Plus, Search, Pencil, Trash2, X, Loader2 } from "lucide-react";

export type FieldDef = {
  key: string;
  label: string;
  type?: "text" | "email" | "tel" | "date" | "number" | "textarea" | "select";
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
  wide?: boolean;
};

type AnyRecord = Record<string, unknown>;

export function AdminCollectionPage({
  title,
  description,
  collection,
  fields,
  defaultValues,
  statusOptions,
  columns,
  actions,
}: {
  title: string;
  description?: string;
  collection: string;
  fields: FieldDef[];
  defaultValues?: Record<string, unknown>;
  statusOptions?: { value: string; label: string }[];
  columns: { key: string; label: string; render?: (v: unknown, row: AnyRecord) => React.ReactNode }[];
  actions?: React.ReactNode;
}) {
  const [items, setItems] = useState<AnyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editing, setEditing] = useState<AnyRecord | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<Record<string, unknown>>(defaultValues || {});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/${collection}`, { cache: "no-store" });
        const data = await res.json();
        if (!cancelled) setItems((data.items || []) as AnyRecord[]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [collection]);

  async function reload() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/${collection}`, { cache: "no-store" });
      const data = await res.json();
      setItems((data.items || []) as AnyRecord[]);
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    return items.filter((it) => {
      if (statusFilter !== "all" && (it.status || "") !== statusFilter) return false;
      if (!q) return true;
      const hay = JSON.stringify(it).toLowerCase();
      return hay.includes(q.toLowerCase());
    }).sort((a,b) => String(b.createdAt || b.created_at || "").localeCompare(String(a.createdAt || a.created_at || "")));
  }, [items, q, statusFilter]);

  function startCreate() {
    setEditing(null);
    setForm({ ...(defaultValues || {}) });
    setError("");
    setOpen(true);
  }
  function startEdit(row: AnyRecord) {
    setEditing(row);
    setForm({ ...row });
    setError("");
    setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const method = editing ? "PATCH" : "POST";
      const payload = editing ? { ...form, id: editing.id } : form;
      const res = await fetch(`/api/admin/${collection}`, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setOpen(false);
      await reload();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this record? This action cannot be undone.")) return;
    await fetch(`/api/admin/${collection}?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await reload();
  }

  return (
    <DashboardShell
      title={title}
      description={description}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <Button onClick={startCreate}><Plus className="h-4 w-4" /> Add new</Button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-col gap-3 rounded-2xl border border-[#e6e0d8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a9592]" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${title.toLowerCase()}...`} className="pl-9" />
          </div>
          <div className="flex items-center gap-3">
            {statusOptions && (
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-11 rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#41514f]">
                <option value="all">All statuses</option>
                {statusOptions.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            )}
            <div className="text-sm text-[#6a7a77]">{filtered.length} record{filtered.length === 1 ? "" : "s"}</div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#e6e0d8] bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#f8f6f2] text-[#5f6d6a]">
                <tr>
                  {columns.map((c) => <th key={c.key} className="px-4 py-3 font-semibold">{c.label}</th>)}
                  <th className="px-4 py-3 font-semibold w-[120px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee8e0]">
                {loading ? (
                  <tr><td colSpan={columns.length + 1} className="px-4 py-10 text-center text-[#7a8683]"><span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading...</span></td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={columns.length + 1} className="px-4 py-10 text-center text-[#7a8683]">No records yet. Click &ldquo;Add new&rdquo; to create one.</td></tr>
                ) : filtered.map((row) => (
                  <tr key={String(row.id)} className="hover:bg-[#fcfaf7]">
                    {columns.map((c) => (
                      <td key={c.key} className="px-4 py-3 text-[#445352] align-top">
                        {c.render ? c.render(row[c.key], row) : String(row[c.key] ?? "—")}
                      </td>
                    ))}
                    <td className="px-4 py-3 align-top">
                      <div className="flex items-center gap-2">
                        <button onClick={() => startEdit(row)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#ddd6cd] text-[#5f6d6a] hover:bg-[#f6f3ee]" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => remove(String(row.id))} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#ecdcdc] text-[#b35a5a] hover:bg-[#fbf2f2]" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#e6e0d8] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl text-[#223332]">{editing ? "Edit record" : "Add new record"}</h2>
                <p className="mt-1 text-sm text-[#6a7a77]">{title}</p>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-[#6a7a77] hover:bg-[#f6f3ee]" aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={save} className="mt-6 grid gap-5 sm:grid-cols-2">
              {fields.map((f) => (
                <div key={f.key} className={f.wide || f.type === "textarea" ? "sm:col-span-2" : ""}>
                  <Label className="mb-2 block">{f.label}{f.required ? " *" : ""}</Label>
                  {f.type === "textarea" ? (
                    <Textarea value={String(form[f.key] ?? "")} onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))} placeholder={f.placeholder} required={f.required} />
                  ) : f.type === "select" ? (
                    <select value={String(form[f.key] ?? "")} onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))} required={f.required} className="flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-4 py-2 text-sm text-[#2f3a38] focus:outline-none focus:ring-2 focus:ring-[#4f7f76]">
                      <option value="">Select...</option>
                      {(f.options || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : (
                    <Input type={f.type || "text"} value={String(form[f.key] ?? "")} onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))} placeholder={f.placeholder} required={f.required} />
                  )}
                </div>
              ))}
              {error && <div className="sm:col-span-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
              <div className="sm:col-span-2 flex items-center justify-end gap-3 border-t border-[#eee8e0] pt-5">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={saving}>{saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : (editing ? "Save changes" : "Create record")}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export function StatusPill({ value }: { value: unknown }) {
  const v = String(value || "").toLowerCase();
  const tone =
    ["hired", "active", "present", "resolved", "approved", "completed", "signed", "active_placement", "placement_confirmed", "placed", "responded", "sent"].includes(v) ? "bg-[#e7f2ec] text-[#356a56]" :
    ["rejected", "withdrawn", "cancelled", "absent", "failed", "overdue", "expired", "terminated", "declined", "expired_link"].includes(v) ? "bg-[#f9ecec] text-[#a44f4f]" :
    ["pending", "new_application", "submitted", "draft", "review", "under_review", "reopened", "in_progress", "onboarding", "new", "ready", "partial", "queued"].includes(v) ? "bg-[#f5efe3] text-[#8a6530]" :
    ["shortlisted", "interview_scheduled", "interview_completed", "selected", "scheduled", "contacted"].includes(v) ? "bg-[#eaf0f6] text-[#4f6d8a]" :
    "bg-[#f1eeea] text-[#5f6d6a]";
  const label = String(value || "—").replace(/_/g, " ");
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${tone}`}>{label}</span>;
}

