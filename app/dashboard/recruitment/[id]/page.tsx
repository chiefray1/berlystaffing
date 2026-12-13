"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import { ArrowLeft, CalendarClock, CheckCircle2, Loader2 } from "lucide-react";

type AnyRecord = Record<string, unknown>;
type Bundle = { application: AnyRecord; history: AnyRecord[]; interviews: AnyRecord[]; candidate: AnyRecord | null };

const STATUSES = [
  "new_application", "initial_screening", "under_review", "shortlisted", "interview_scheduled",
  "interview_completed", "assessment", "reference_verification", "background_verification",
  "selected", "offer_sent", "offer_accepted", "onboarding", "hired", "rejected", "withdrawn",
];

const selectClass = "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

function text(value: unknown) { return value == null || value === "" ? "—" : String(value); }

export default function Page() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [data, setData] = useState<Bundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ status: "", note: "", scheduleInterview: false, interviewAt: "", interviewType: "video", interviewer: "", interviewLocation: "" });

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/recruitment/${id}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not load application.");
      setData(json);
      setForm((f) => ({ ...f, status: String(json.application?.status || "new_application") }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load application.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { void (async () => { await load(); })(); }, [load]);

  async function update(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/admin/recruitment/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not update application.");
      setSuccess("Application updated.");
      setForm((f) => ({ ...f, note: "", scheduleInterview: false, interviewAt: "" }));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update application.");
    } finally {
      setSaving(false);
    }
  }

  const app = data?.application;

  return (
    <DashboardShell
      title={app ? `Application ${text(app.reference)}` : "Application"}
      description="Review the candidate, move them through the pipeline, and schedule interviews."
      actions={<Button asChild variant="outline" size="sm"><Link href="/dashboard/recruitment"><ArrowLeft className="h-4 w-4" /> Back to pipeline</Link></Button>}
    >
      {loading ? (
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-10 text-center text-[#7a8683]"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" /> Loading application...</div>
      ) : error && !app ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>
      ) : !app ? (
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-10 text-center text-[#7a8683]">Application not found.</div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl text-[#223332]">{text(app.full_name ?? app.fullName)}</h2>
                  <p className="mt-1 text-sm text-[#6a7a77]">{text(app.position)} · {text(app.reference)}</p>
                </div>
                <StatusPill value={text(app.status)} />
              </div>

              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  ["Email", app.email], ["Phone", app.phone], ["Location", app.city || app.address || app.state],
                  ["Experience", app.experience_summary], ["Skills", app.skills], ["Qualifications", app.qualifications],
                  ["Expected salary", app.expected_salary], ["Availability", app.availability],
                  ["Applied", app.created_at ? new Date(String(app.created_at)).toLocaleString() : null],
                  ["Source", app.source],
                ].map(([label, value]) => (
                  <div key={String(label)}>
                    <dt className="text-xs uppercase tracking-wide text-[#8a9693]">{String(label)}</dt>
                    <dd className="mt-1 whitespace-pre-line text-sm text-[#2f3a38]">{text(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#243332]">Pipeline history</h2>
              <div className="mt-4 space-y-4">
                {(data?.history ?? []).length === 0 ? (
                  <p className="text-sm text-[#7a8683]">No status changes recorded yet.</p>
                ) : (data?.history ?? []).map((h, i) => (
                  <div key={text(h.id)} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#2f5d57]" />
                      {i < (data?.history?.length ?? 0) - 1 && <span className="mt-1 h-full w-px flex-1 bg-[#e0dad2]" />}
                    </div>
                    <div className="pb-3">
                      <p className="text-sm font-medium text-[#2f3a38]">{text(h.to_status).replace(/_/g, " ")}</p>
                      <p className="text-xs text-[#8a9693]">
                        {h.from_status ? `from ${String(h.from_status).replace(/_/g, " ")} · ` : ""}
                        {h.created_at ? new Date(String(h.created_at)).toLocaleString() : ""}
                      </p>
                      {h.note ? <p className="mt-1 text-sm text-[#5f6d6a]">{text(h.note)}</p> : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <form onSubmit={update} className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#243332]">Update stage</h2>
              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
              {success && <p className="mt-2 flex items-center gap-2 text-sm text-green-700"><CheckCircle2 className="h-4 w-4" /> {success}</p>}
              <div className="mt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Stage</Label>
                  <select id="status" className={selectClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="note">Note</Label>
                  <Textarea id="note" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Internal note for this change" />
                </div>
                <label className="flex items-center gap-2 text-sm text-[#31403e]">
                  <input type="checkbox" checked={form.scheduleInterview} onChange={(e) => setForm({ ...form, scheduleInterview: e.target.checked })} />
                  <CalendarClock className="h-4 w-4" /> Schedule an interview
                </label>
                {form.scheduleInterview && (
                  <div className="space-y-4 rounded-xl bg-[#faf8f5] p-4">
                    <div className="space-y-2">
                      <Label htmlFor="interviewAt">Date & time</Label>
                      <Input id="interviewAt" type="datetime-local" required value={form.interviewAt} onChange={(e) => setForm({ ...form, interviewAt: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="interviewType">Type</Label>
                      <select id="interviewType" className={selectClass} value={form.interviewType} onChange={(e) => setForm({ ...form, interviewType: e.target.value })}>
                        <option value="video">Video</option>
                        <option value="phone">Phone</option>
                        <option value="in_person">In person</option>
                        <option value="panel">Panel</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="interviewer">Interviewer</Label>
                      <Input id="interviewer" value={form.interviewer} onChange={(e) => setForm({ ...form, interviewer: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="interviewLocation">Location / link</Label>
                      <Input id="interviewLocation" value={form.interviewLocation} onChange={(e) => setForm({ ...form, interviewLocation: e.target.value })} />
                    </div>
                  </div>
                )}
                <Button type="submit" disabled={saving} className="w-full">
                  {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : "Save changes"}
                </Button>
              </div>
            </form>

            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#243332]">Interviews</h2>
              <div className="mt-4 space-y-3">
                {(data?.interviews ?? []).length === 0 ? (
                  <p className="text-sm text-[#7a8683]">No interviews scheduled.</p>
                ) : (data?.interviews ?? []).map((i) => (
                  <div key={text(i.id)} className="rounded-xl border border-[#eee8e0] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-[#2f3a38]">{text(i.interview_type).replace(/_/g, " ")}</p>
                      <StatusPill value={text(i.status)} />
                    </div>
                    <p className="mt-1 text-xs text-[#7a8683]">{i.scheduled_at ? new Date(String(i.scheduled_at)).toLocaleString() : ""}</p>
                    <p className="text-xs text-[#7a8683]">{text(i.interviewer)} · {text(i.location)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
