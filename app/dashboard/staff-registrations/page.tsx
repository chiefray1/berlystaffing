"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  Briefcase,
  ClipboardList,
  FileSignature,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DashboardShell } from "@/components/dashboard/shell";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import { STAFF_STATUS_OPTIONS } from "@/lib/content/staff-registration";

type Row = Record<string, unknown>;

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

function rolesOf(row: Row) {
  return [...list(row, "staff_categories"), text(row, "other_staff_category")].filter(Boolean);
}

function money(value: unknown) {
  if (value === null || value === undefined || value === "") return "";
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  return `₦${n.toLocaleString("en-NG")}`;
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8a9592]">{label}</dt>
      <dd className="mt-1 whitespace-pre-line text-sm text-[#2f3a38]">{value || "—"}</dd>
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

export default function StaffRegistrationsPage() {
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Row | null>(null);
  const [status, setStatus] = useState("submitted");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [converting, setConverting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/staff_registrations", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load staff registrations.");
      setItems((data.items || []) as Row[]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not load staff registrations.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/staff_registrations", { cache: "no-store" });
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
      .sort((a, b) => text(b, "created_at").localeCompare(text(a, "created_at")));
  }, [items, q, statusFilter]);

  const counts = useMemo(() => {
    const total = items.length;
    const submitted = items.filter((r) => text(r, "status") === "submitted").length;
    const inProgress = items.filter((r) =>
      ["under_review", "contacted", "screening"].includes(text(r, "status")),
    ).length;
    const shortlisted = items.filter((r) =>
      ["shortlisted", "placed"].includes(text(r, "status")),
    ).length;
    return { total, submitted, inProgress, shortlisted };
  }, [items]);

  function openRow(row: Row) {
    setSelected(row);
    setStatus(text(row, "status") || "submitted");
    setNotes(text(row, "notes"));
    setError("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/staff_registrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selected.id, status, notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save changes.");
      setSelected(null);
      setNotice("Staff registration updated.");
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save changes.");
    } finally {
      setSaving(false);
    }
  }

  async function convertToCandidate() {
    if (!selected) return;
    setConverting(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/staff-registrations/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selected.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not add to candidates.");
      setSelected(null);
      setNotice(
        data.linkedExisting
          ? "This registration was linked to an existing candidate with the same email address."
          : "Candidate record created and linked to this staff registration.",
      );
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not add to candidates.");
    } finally {
      setConverting(false);
    }
  }

  async function removeRegistration() {
    if (!selected) return;
    if (
      !confirm(
        "Delete this staff registration? This permanently removes the submission and cannot be undone.",
      )
    ) {
      return;
    }
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(
        `/api/admin/staff_registrations?id=${encodeURIComponent(String(selected.id))}`,
        { method: "DELETE" },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not delete this registration.");
      setSelected(null);
      setNotice("Staff registration deleted.");
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not delete this registration.");
    } finally {
      setDeleting(false);
    }
  }

  const roles = selected ? rolesOf(selected) : [];

  return (
    <DashboardShell
      title="Staff Registrations"
      description="Staff Registration Form submissions from people looking for work with Beryl. Review details, update status, keep notes, and add strong applicants to the candidate database."
    >
      <div className="space-y-5">
        {notice ? (
          <div className="rounded-xl border border-[#cfe3d8] bg-[#eff7f2] px-4 py-3 text-sm text-[#356a56]">
            {notice}
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total registrations", value: counts.total },
            { label: "New / submitted", value: counts.submitted },
            { label: "In review", value: counts.inProgress },
            { label: "Shortlisted / placed", value: counts.shortlisted },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#e6e0d8] bg-white px-4 py-4"
            >
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#7a8683]">
                {item.label}
              </p>
              <p className="mt-1 font-display text-3xl leading-none text-[#223332]">
                {loading ? "—" : item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-[#e6e0d8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a9592]" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, role, phone, location..."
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
              {STAFF_STATUS_OPTIONS.map((s) => (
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
                  <th className="px-4 py-3 font-semibold">Applicant</th>
                  <th className="px-4 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 font-semibold">Roles sought</th>
                  <th className="px-4 py-3 font-semibold">Arrangement</th>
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
                      No staff registrations yet. Submissions from the public Staff Registration Form
                      (Staffing services → Register as staff) will appear here.
                    </td>
                  </tr>
                ) : (
                  filtered.map((row) => (
                    <tr key={String(row.id || row.reference)} className="hover:bg-[#fcfaf7]">
                      <td className="px-4 py-3 font-medium text-[#23413d]">
                        {text(row, "reference") || "—"}
                      </td>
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
                      <td className="px-4 py-3">{rolesOf(row).join(", ") || "—"}</td>
                      <td className="px-4 py-3">
                        <div>{text(row, "work_arrangement") || "—"}</div>
                        {text(row, "preferred_location") ? (
                          <div className="text-xs text-[#7a8683]">
                            {text(row, "preferred_location")}
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill value={text(row, "status") || "submitted"} />
                        {text(row, "candidate_id") ? (
                          <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#356a56]">
                            <BadgeCheck className="h-3 w-3" /> Candidate
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-[#5f6d6a]">
                        {text(row, "created_at").slice(0, 10) || "—"}
                      </td>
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
                  <FileSignature className="h-3.5 w-3.5" /> Staff Registration Form
                </p>
                <h2 className="mt-2 font-display text-2xl text-[#223332]">
                  {[text(selected, "title"), text(selected, "full_name")].filter(Boolean).join(" ") ||
                    "Applicant"}
                </h2>
                <p className="mt-1 text-sm text-[#6a7a77]">
                  Ref: {text(selected, "reference") || "—"} · Submitted{" "}
                  {text(selected, "created_at").slice(0, 10) || "—"} · Status:{" "}
                  {text(selected, "status") || "submitted"}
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
                  <Phone className="h-4 w-4 text-[#4f7f76]" /> Personal details
                </h3>
                <dl className="mt-3 grid gap-4 rounded-xl border border-[#eee8e0] bg-[#fcfaf7] p-4 sm:grid-cols-3">
                  <DetailItem
                    label="Full name"
                    value={[text(selected, "title"), text(selected, "full_name")].filter(Boolean).join(" ")}
                  />
                  <DetailItem label="Phone" value={text(selected, "phone")} />
                  <DetailItem label="Alternate phone" value={text(selected, "alternate_phone")} />
                  <DetailItem label="Email" value={text(selected, "email")} />
                  <DetailItem
                    label="House address"
                    value={text(selected, "house_address") || text(selected, "address")}
                  />
                  <DetailItem label="BVN" value={text(selected, "bvn")} />
                  <DetailItem label="NIN" value={text(selected, "nin")} />
                  <DetailItem label="City / LGA" value={text(selected, "city")} />
                  <DetailItem label="State of residence" value={text(selected, "state_of_residence")} />
                  <DetailItem label="State of origin" value={text(selected, "state_of_origin")} />
                  <DocumentLink label="Passport photograph" url={text(selected, "photo_url")} />
                </dl>
              </section>

              <section>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-[#223332]">
                  <Briefcase className="h-4 w-4 text-[#4f7f76]" /> Work preferences
                </h3>
                <dl className="mt-3 grid gap-4 rounded-xl border border-[#eee8e0] bg-[#fcfaf7] p-4 sm:grid-cols-3">
                  <DetailItem label="Roles sought" value={roles.join(", ")} />
                  <DetailItem label="Work arrangement" value={text(selected, "work_arrangement")} />
                  <DetailItem label="Preferred location" value={text(selected, "preferred_location")} />
                  <DetailItem label="Availability" value={text(selected, "availability")} />
                  <DetailItem
                    label="Expected monthly salary"
                    value={money(selected.expected_salary ?? selected.expectedSalary)}
                  />
                  <DetailItem
                    label="Years of experience"
                    value={text(selected, "years_experience")}
                  />
                </dl>
              </section>

              <section>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-[#223332]">
                  <ClipboardList className="h-4 w-4 text-[#4f7f76]" /> Experience &amp; skills
                </h3>
                <dl className="mt-3 grid gap-4 rounded-xl border border-[#eee8e0] bg-[#fcfaf7] p-4 sm:grid-cols-2">
                  <DetailItem label="Skills" value={text(selected, "skills")} />
                  <DetailItem label="Qualifications / education" value={text(selected, "qualifications")} />
                  <DocumentLink label="Resume / CV" url={text(selected, "resume_url")} />
                  <div className="sm:col-span-2">
                    <DetailItem
                      label="Work experience summary"
                      value={text(selected, "experience_summary")}
                    />
                  </div>
                </dl>
              </section>

              <section>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-[#223332]">
                  <Users className="h-4 w-4 text-[#4f7f76]" /> Referee
                </h3>
                <dl className="mt-3 grid gap-4 rounded-xl border border-[#eee8e0] bg-[#fcfaf7] p-4 sm:grid-cols-3">
                  <DetailItem label="Referee name" value={text(selected, "referee_name")} />
                  <DetailItem label="Referee phone" value={text(selected, "referee_phone")} />
                  <DetailItem
                    label="Relationship"
                    value={text(selected, "referee_relationship")}
                  />
                </dl>
              </section>

              <section>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-[#223332]">
                  <MapPin className="h-4 w-4 text-[#4f7f76]" /> Declaration
                </h3>
                <div className="mt-3 rounded-xl border border-[#eee8e0] bg-[#fcfaf7] p-4 text-sm leading-7 text-[#5f6d6a]">
                  I,{" "}
                  <strong className="text-[#2f3a38]">
                    {text(selected, "declaration_name") || "—"}
                  </strong>
                  , declare that the information provided is accurate and true. I accept full
                  responsibility for any false information according to Nigerian law.
                  <div className="mt-2 text-xs text-[#7a8683]">
                    Declaration date: {text(selected, "declaration_date") || "—"} · Declaration
                    signed: {flag(selected, "declaration_accepted") ? "Yes" : "No"}
                  </div>
                </div>
              </section>

              {text(selected, "candidate_id") ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#cfe3d8] bg-[#eff7f2] px-4 py-3 text-sm text-[#356a56]">
                  <span className="inline-flex items-center gap-2">
                    <BadgeCheck className="h-4 w-4" /> This registration is linked to a candidate record.
                  </span>
                  <a
                    href="/dashboard/candidates"
                    className="font-medium underline underline-offset-4"
                  >
                    Open candidates
                  </a>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d9e2f0] bg-[#f4f8fd] px-4 py-3">
                  <p className="text-sm text-[#41514f]">
                    Add this applicant to the candidate database so they can be matched to staffing
                    requests and job openings.
                  </p>
                  <Button type="button" variant="outline" onClick={convertToCandidate} disabled={converting}>
                    {converting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Adding...
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" /> Add to candidates
                      </>
                    )}
                  </Button>
                </div>
              )}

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
                      {STAFF_STATUS_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label className="mb-2 block">Recruiter notes</Label>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Screening outcome, interview notes, roles discussed, follow-up..."
                      rows={3}
                    />
                  </div>
                </div>
                {error ? (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                ) : null}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={removeRegistration}
                    disabled={deleting}
                    className="text-[#a44f4f] hover:text-[#8a3a3a]"
                  >
                    {deleting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="h-4 w-4" /> Delete
                      </>
                    )}
                  </Button>
                  <div className="flex flex-wrap items-center gap-3">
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
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : null}
    </DashboardShell>
  );
}
