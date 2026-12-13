"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle, CheckCircle2, Download, FileStack, Loader2, Search, Trash2, UploadCloud,
} from "lucide-react";

type DocRow = Record<string, unknown>;

const CATEGORIES = [
  "Employment contract", "Offer letter", "CV", "ID document", "Certificate",
  "Training document", "Performance report", "Disciplinary record", "Resignation letter",
  "Termination letter", "Other",
];

const selectClass = "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

function text(value: unknown) {
  return value == null || value === "" ? "—" : String(value);
}

function expiryState(value: unknown) {
  if (!value) return "none" as const;
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "none" as const;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((date.getTime() - today.getTime()) / 86_400_000);
  if (days < 0) return "expired" as const;
  if (days <= 30) return "soon" as const;
  return "ok" as const;
}

export function DocumentsManager() {
  const [items, setItems] = useState<DocRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    employeeName: "", name: "", category: "Employment contract", expiresAt: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/employee_documents", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load documents.");
      setItems(data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load documents.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void (async () => { await load(); })(); }, [load]);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError("Choose a file to upload.");
      return;
    }
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const uploadBody = new FormData();
      uploadBody.set("file", file);
      uploadBody.set("bucket", "employee-documents");
      uploadBody.set("folder", "documents");
      uploadBody.set("signedDays", "365");
      const uploadRes = await fetch("/api/admin/upload", { method: "POST", body: uploadBody });
      const uploaded = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploaded.error || "Upload failed.");

      const res = await fetch("/api/admin/employee_documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeName: form.employeeName || "Business document",
          name: form.name || file.name,
          category: form.category,
          expiresAt: form.expiresAt || null,
          fileUrl: uploaded.url,
          status: "pending_verification",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save the document.");

      setSuccess("Document uploaded and saved.");
      setForm({ employeeName: "", name: "", category: "Employment contract", expiresAt: "" });
      if (fileRef.current) fileRef.current.value = "";
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(id: string, status: string) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/employee_documents", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not update the document.");
      }
      setItems((prev) => prev.map((d) => (String(d.id) === id ? { ...d, status } : d)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the document.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this document record? The stored file is kept for audit.")) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/employee_documents?id=${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not delete the document.");
      }
      setItems((prev) => prev.filter((d) => String(d.id) !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the document.");
    } finally {
      setBusy(false);
    }
  }

  const stats = useMemo(() => {
    let expired = 0, soon = 0, verified = 0;
    for (const d of items) {
      const state = expiryState(d.expiresAt ?? d.expires_at);
      if (state === "expired") expired += 1;
      if (state === "soon") soon += 1;
      if (String(d.status) === "verified") verified += 1;
    }
    return { total: items.length, verified, expired, soon };
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((d) => {
      if (statusFilter !== "all" && String(d.status) !== statusFilter) return false;
      if (!q) return true;
      return [d.name, d.employeeName, d.employee_name, d.category]
        .some((v) => String(v ?? "").toLowerCase().includes(q));
    });
  }, [items, query, statusFilter]);

  return (
    <DashboardShell
      title="Documents"
      description="Upload and verify employee documents, track expiry dates, and keep a secure audit trail. Files are stored in Supabase Storage when configured."
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total documents", value: stats.total, icon: FileStack, tone: "" },
            { label: "Verified", value: stats.verified, icon: CheckCircle2, tone: "text-green-700" },
            { label: "Expiring in 30 days", value: stats.soon, icon: AlertTriangle, tone: "text-amber-700" },
            { label: "Expired", value: stats.expired, icon: AlertTriangle, tone: "text-red-700" },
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

        <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
          <form onSubmit={upload} className="h-fit rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <div className="flex items-center gap-2">
              <UploadCloud className="h-5 w-5 text-[#2f5d57]" />
              <h2 className="text-lg font-semibold text-[#243332]">Upload a document</h2>
            </div>
            <p className="mt-1 text-sm text-[#6a7a77]">PDF, Word, JPEG or PNG up to 10MB.</p>

            <div className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file">File</Label>
                <input
                  id="file"
                  ref={fileRef}
                  type="file"
                  required
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  className="block w-full rounded-xl border border-[#d9d3ca] bg-white px-3 py-2.5 text-sm text-[#2f3a38] file:mr-3 file:rounded-lg file:border-0 file:bg-[#edf4f2] file:px-3 file:py-1.5 file:text-sm file:text-[#2f5d57]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="employeeName">Employee / owner</Label>
                <Input id="employeeName" value={form.employeeName} onChange={(e) => setForm({ ...form, employeeName: e.target.value })} placeholder="e.g. Ada Okafor" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Document name</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Defaults to the file name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <select id="category" className={selectClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="expiresAt">Expiry date (optional)</Label>
                <Input id="expiresAt" type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
              </div>
              <Button type="submit" disabled={busy} className="w-full">
                {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Uploading...</> : "Upload document"}
              </Button>
            </div>
          </form>

          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#243332]">Document register</h2>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa5a2]" />
                  <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search documents" className="h-10 w-48 pl-9" />
                </div>
                <select className="h-10 rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">All statuses</option>
                  <option value="pending_verification">Pending verification</option>
                  <option value="verified">Verified</option>
                  <option value="expired">Expired</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {loading ? (
                <div className="py-10 text-center text-sm text-[#7a8683]"><Loader2 className="mx-auto mb-2 h-4 w-4 animate-spin" /> Loading documents...</div>
              ) : filtered.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#7a8683]">No documents match your filters.</p>
              ) : filtered.map((d) => {
                const expiry = expiryState(d.expiresAt ?? d.expires_at);
                const state = String(d.status || "pending_verification");
                const fileUrl = d.fileUrl ?? d.file_url;
                return (
                  <div key={String(d.id)} className="rounded-xl border border-[#eee8e0] p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-[#2f3a38]">{text(d.name)}</p>
                          <StatusPill value={state} />
                          {expiry === "soon" && <Badge className="bg-amber-50 text-[10px] text-amber-800">expiring soon</Badge>}
                          {expiry === "expired" && <Badge className="bg-red-50 text-[10px] text-red-700">expired</Badge>}
                        </div>
                        <p className="mt-1 text-xs text-[#7a8683]">
                          {text(d.employeeName ?? d.employee_name)} · {text(d.category)}
                          {d.expiresAt || d.expires_at ? ` · expires ${text(d.expiresAt ?? d.expires_at)}` : ""}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {fileUrl ? (
                          <Button asChild size="sm" variant="outline">
                            <a href={String(fileUrl)} target="_blank" rel="noreferrer"><Download className="h-3.5 w-3.5" /> Open</a>
                          </Button>
                        ) : null}
                        {state !== "verified" && (
                          <Button size="sm" variant="outline" disabled={busy} onClick={() => void setStatus(String(d.id), "verified")}>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" disabled={busy} onClick={() => void remove(String(d.id))} aria-label="Delete document">
                          <Trash2 className="h-4 w-4 text-[#a05b4f]" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
