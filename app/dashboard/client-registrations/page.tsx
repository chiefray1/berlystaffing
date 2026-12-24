"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Search, X, FileSignature, Mail, Phone, MapPin, Users, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DashboardShell } from "@/components/dashboard/shell";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import { CLIENT_SOP_REFERENCE } from "@/lib/content/client-sop";

type Row = Record<string, unknown>;

const STATUS_OPTIONS = [
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under review" },
  { value: "contacted", label: "Contacted" },
  { value: "consultation", label: "Consultation" },
  { value: "requirements_confirmed", label: "Requirements confirmed" },
  { value: "active", label: "Active client" },
  { value: "declined", label: "Declined" },
];

function text(row: Row, snake: string, camel?: string) {
  const camelKey = camel || snake.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());
  const value = row[snake] ?? row[camelKey];
  return value === null || value === undefined ? "" : String(value);
}

function list(row: Row, snake: string, camel?: string) {
  const camelKey = camel || snake.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());
  const value = row[snake] ?? row[camelKey];
  return Array.isArray(value) ? value.map(String).filter(Boolean) : [];
}

function flag(row: Row, snake: string) {
  const camelKey = snake.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());
  const value = row[snake] ?? row[camelKey];
  return value === true || value === "true";
}

function staffNeeded(row: Row) {
  return [...list(row, "staff_categories"), text(row, "other_staff_category")].filter(Boolean);
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8a9592]">{label}</dt>
      <dd className="mt-1 text-sm text-[#2f3a38]">{value || "—"}</dd>
    </div>
  );
}

function DocumentLink({ label, url }: { label: string; url: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8a9592]">{label}</dt>
      <dd className="mt-1 text-sm text-[#2f3a38]">
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-[#0c2a6c] underline underline-offset-4 hover:text-[#0a1628]"
          >
            Open file
          </a>
        ) : (
          "—"
        )}
      </dd>
    </div>
  );
}

export default function ClientRegistrationsPage() {
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Row | null>(null);
  const [status, setStatus] = useState("submitted");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/client_registrations", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load registrations.");
      setItems((data.items || []) as Row[]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not load registrations.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/client_registrations", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled) setItems((data.items || []) as Row[]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    return items
      .filter((row) => {
        if (statusFilter !== "all" && text(row, "status") !== statusFilter) return false;
        if (!q) return true;
        return JSON.stringify(row).toLowerCase().includes(q.toLowerCase());
      })
      .sort((a, b) =>
        text(b, "created_at").localeCompare(text(a, "created_at")),
      );
  }, [items, q, statusFilter]);

  function openRow(row: Row) {
    setSelected(row);
    setStatus(text(row, "status") || "submitted");
    setNotes(text(row, "notes"));
    setError("");
    setNotice("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/client_registrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selected.id, status, notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save changes.");
      setSelected(null);
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save changes.");
    } finally {
      setSaving(false);
    }
  }

  const scope = selected ? list(selected, "scope_of_job") : [];
  const services = selected ? list(selected, "services") : [];
  const staffCategories = selected ? staffNeeded(selected) : [];
  const communication = selected ? list(selected, "preferred_communication") : [];

  return (
    <DashboardShell
      title="Client Registrations"
      description="Client Registration Form submissions completed after accepting the Client SOP. Use the record view for official-use notes and status."
    >
      <div className="space-y-5">
        {notice ? (
          <div className="rounded-xl border border-[#cfe3d8] bg-[#eff7f2] px-4 py-3 text-sm text-[#356a56]">
            {notice}
          </div>
        ) : null}

        <div className="flex flex-col gap-3 rounded-2xl border border-[#e6e0d8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a9592]" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search client registrations..."
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-11 rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#41514f]"
            >
              <option value="all">All statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <div className="text-sm text-[#6a7a77]">
              {filtered.length} registration{filtered.length === 1 ? "" : "s"}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#e6e0d8] bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#f8f6f2] text-[#5f6d6a]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Ref</th>
                  <th className="px-4 py-3 font-semibold">Client</th>
                  <th className="px-4 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 font-semibold">Service required</th>
                  <th className="px-4 py-3 font-semibold">Staff required</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Submitted</th>
                  <th className="w-[100px] px-4 py-3 font-semibold">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee8e0]">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-[#7a8683]">
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" /> Loading...
                      </span>
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-[#7a8683]">
                      No client registrations yet. Submissions from the public Client Registration Form will appear here.
                    </td>
                  </tr>
                ) : (
                  filtered.map((row) => (
                    <tr key={String(row.id || row.reference)} className="hover:bg-[#fcfaf7]">
                      <td className="px-4 py-3 font-medium text-[#23413d]">{text(row, "reference") || "—"}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#2f3a38]">
                          {[text(row, "title"), text(row, "full_name")].filter(Boolean).join(" ") || "—"}
                        </div>
                        <div className="text-xs text-[#7a8683]">{text(row, "email")}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div>{text(row, "phone") || "—"}</div>
                        {text(row, "alternate_phone") ? (
                          <div className="text-xs text-[#7a8683]">{text(row, "alternate_phone")}</div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">{list(row, "services").join(", ") || "—"}</td>
                      <td className="px-4 py-3">{staffNeeded(row).join(", ") || "—"}</td>
                      <td className="px-4 py-3">
                        <StatusPill value={text(row, "status") || "submitted"} />
                      </td>
                      <td className="px-4 py-3 text-[#5f6d6a]">{text(row, "created_at").slice(0, 10) || "—"}</td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="outline" onClick={() => openRow(row)}>
                          View
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#e6e0d8] bg-white p-6 shadow-xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-[#eee8e0] pb-5">
              <div>
                <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6a7a77]">
                  <FileSignature className="h-3.5 w-3.5" /> Client Registration Form
                </p>
                <h2 className="mt-2 font-display text-2xl text-[#223332]">
                  {[text(selected, "title"), text(selected, "full_name")].filter(Boolean).join(" ") || "Client"}
                </h2>
                <p className="mt-1 text-sm text-[#6a7a77]">
                  Ref: {text(selected, "reference") || "—"} · SOP accepted ({text(selected, "sop_reference") || CLIENT_SOP_REFERENCE})
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-[#6a7a77] hover:bg-[#f6f3ee]"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <section>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-[#223332]">
                  <Phone className="h-4 w-4 text-[#4f7f76]" /> Client details
                </h3>
                <dl className="mt-3 grid gap-4 rounded-xl border border-[#eee8e0] bg-[#fcfaf7] p-4 sm:grid-cols-3">
                  <DetailItem label="Full name" value={[text(selected, "title"), text(selected, "full_name")].filter(Boolean).join(" ")} />
                  <DetailItem label="Phone" value={text(selected, "phone")} />
                  <DetailItem label="Alternate phone" value={text(selected, "alternate_phone")} />
                  <DetailItem label="Email" value={text(selected, "email")} />
                  <DetailItem label="State of origin" value={text(selected, "state_of_origin")} />
                  <DetailItem label="LGA" value={text(selected, "lga")} />
                  <DetailItem label="Office / work address" value={text(selected, "work_address")} />
                  <DetailItem label="House address" value={text(selected, "house_address")} />
                  <DetailItem label="NIN" value={text(selected, "nin")} />
                  <DocumentLink label="Passport photograph" url={text(selected, "passport_url")} />
                </dl>
              </section>

              <section>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-[#223332]">
                  <Users className="h-4 w-4 text-[#4f7f76]" /> Requirements
                </h3>
                <dl className="mt-3 grid gap-4 rounded-xl border border-[#eee8e0] bg-[#fcfaf7] p-4 sm:grid-cols-3">
                  <DetailItem label="Service required" value={services.join(", ")} />
                  <DetailItem label="Staff required" value={staffCategories.join(", ")} />
                  <DetailItem label="Preferred communication" value={communication.join(", ")} />
                  <DetailItem label="Type of house" value={text(selected, "house_type")} />
                  <DetailItem label="Number of wards" value={text(selected, "number_of_wards")} />
                  <DetailItem label="Household size" value={text(selected, "household_size")} />
                  <DetailItem label="Age of first child" value={text(selected, "first_child_age")} />
                  <DetailItem label="Age of last child" value={text(selected, "last_child_age")} />
                  <DetailItem
                    label="Church fellowship preferred"
                    value={text(selected, "church_fellowship") || "Not specified"}
                  />
                </dl>
              </section>

              <section>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-[#223332]">
                  <ClipboardList className="h-4 w-4 text-[#4f7f76]" /> Scope of the job
                </h3>
                {scope.length === 0 ? (
                  <p className="mt-2 text-sm text-[#7a8683]">No scope items were listed.</p>
                ) : (
                  <ol className="mt-3 space-y-2 rounded-xl border border-[#eee8e0] bg-[#fcfaf7] p-4 text-sm text-[#2f3a38]">
                    {scope.map((item, index) => (
                      <li key={`${index}-${item}`} className="flex gap-3">
                        <span className="font-semibold text-[#4f7f76]">{index + 1}.</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </section>

              <section>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-[#223332]">
                  <MapPin className="h-4 w-4 text-[#4f7f76]" /> Declaration &amp; acknowledgement
                </h3>
                <div className="mt-3 rounded-xl border border-[#eee8e0] bg-[#fcfaf7] p-4 text-sm leading-7 text-[#5f6d6a]">
                  I, <strong className="text-[#2f3a38]">{text(selected, "declaration_name") || "—"}</strong>, declare
                  that the information provided is accurate and true. I accept full responsibility for any false
                  information according to Nigerian law.
                  <div className="mt-2 text-xs text-[#7a8683]">
                    Declaration date: {text(selected, "declaration_date") || "—"} · Declaration signed:{" "}
                    {flag(selected, "declaration_accepted") ? "Yes" : "No"} · SOP agreed:{" "}
                    {flag(selected, "sop_agreed") ? "Yes" : "No"}
                  </div>
                </div>
              </section>

              <form onSubmit={save} className="rounded-xl border border-[#e1dccf] bg-[#fbf9f6] p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a6530]">
                  For official use only
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-[240px_1fr]">
                  <div>
                    <Label className="mb-2 block">Status</Label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus:outline-none focus:ring-2 focus:ring-[#4f7f76]"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label className="mb-2 block">Staff on duty / official notes</Label>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Staff on duty, engagement date, follow-up notes..."
                      rows={3}
                    />
                  </div>
                </div>
                {error ? (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                ) : null}
                <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => setSelected(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={saving}>
                    {saving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                      </>
                    ) : (
                      <>
                        <Mail className="h-4 w-4" /> Save changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </DashboardShell>
  );
}
