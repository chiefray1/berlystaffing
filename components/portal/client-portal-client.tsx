"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import {
  AlertCircle, Building2, CheckCircle2, Clock3, FileText, Loader2, Mail, MapPin, MessageSquare,
  Phone, RefreshCw, Send, UserRound, Users,
} from "lucide-react";

type AnyRecord = Record<string, unknown>;

type Allocation = {
  id: string;
  employeeId?: string | null;
  position?: string | null;
  workLocation?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  status?: string | null;
  notes?: string | null;
  createdAt?: string | null;
  staffName?: string;
  staffJobTitle?: string;
  staffDepartment?: string;
  staffCode?: string;
  staffPhone?: string;
  staffEmail?: string;
  staffStatus?: string;
  staff?: AnyRecord | null;
};

type Feedback = {
  id: string;
  reference?: string | null;
  feedbackType?: string | null;
  subject?: string | null;
  message?: string | null;
  status?: string | null;
  reviewNote?: string | null;
  reviewedAt?: string | null;
  createdAt?: string | null;
  staffId?: string | null;
  staffName?: string | null;
  staffJobTitle?: string | null;
};

type Bundle = {
  configured?: boolean;
  profile: { id: string; fullName: string | null; email: string | null };
  allocations: Allocation[];
  feedback: Feedback[];
  staffingRequests: AnyRecord[];
};

const TABS = [
  { key: "staff", label: "My allocated staff", icon: Users },
  { key: "feedback", label: "Feedback & complaints", icon: MessageSquare },
  { key: "requests", label: "Staffing requests", icon: FileText },
] as const;

const selectClass =
  "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

const INACTIVE_ALLOCATION = ["completed", "ended", "inactive"];

function fmtDateTime(value: unknown) {
  if (!value) return "—";
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fmtDate(value: unknown) {
  if (!value) return "—";
  const raw = String(value);
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00Z` : raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function ClientPortalClient() {
  const [data, setData] = useState<Bundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("staff");
  const [form, setForm] = useState({ feedbackType: "feedback", staffId: "", subject: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetch("/api/portal/client", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not load your client dashboard.");
      setData({
        configured: json.configured !== false,
        profile: json.profile || { id: "", fullName: null, email: null },
        allocations: Array.isArray(json.allocations) ? json.allocations : [],
        feedback: Array.isArray(json.feedback) ? json.feedback : [],
        staffingRequests: Array.isArray(json.staffingRequests) ? json.staffingRequests : [],
      });
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your client dashboard.");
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

  const allocations = useMemo(() => data?.allocations ?? [], [data]);
  const feedback = useMemo(() => data?.feedback ?? [], [data]);
  const requests = useMemo(() => data?.staffingRequests ?? [], [data]);

  const activeAllocations = useMemo(
    () => allocations.filter((a) => !INACTIVE_ALLOCATION.includes(String(a.status || "active"))),
    [allocations],
  );
  const pendingFeedback = useMemo(
    () => feedback.filter((f) => String(f.status || "submitted") === "submitted").length,
    [feedback],
  );
  const staffOptions = useMemo(() => {
    const seen = new Set<string>();
    return activeAllocations
      .filter((a) => {
        const id = String(a.employeeId || "");
        if (!id || seen.has(id)) return false;
        seen.add(id);
        return true;
      })
      .map((a) => ({
        id: String(a.employeeId),
        name: a.staffName || "Staff member",
        jobTitle: a.staffJobTitle || "",
      }));
  }, [activeAllocations]);

  async function submitFeedback(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setNotice("");
    const subject = form.subject.trim();
    const message = form.message.trim();
    if (subject.length < 3) {
      setFormError("Give your feedback a subject of at least 3 characters.");
      return;
    }
    if (message.length < 5) {
      setFormError("Write a message of at least 5 characters.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/portal/client", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feedbackType: form.feedbackType,
          staffId: form.staffId,
          subject,
          message,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not send your feedback.");
      const reference = json.feedback?.reference ? ` (${json.feedback.reference})` : "";
      setNotice(
        `Your ${form.feedbackType === "complaint" ? "complaint" : "feedback"} has been sent to the Beryl superadmin${reference}.`,
      );
      setForm({ feedbackType: "feedback", staffId: "", subject: "", message: "" });
      await load(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not send your feedback.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#e6e0d8] bg-white p-10 text-center text-[#7a8683]">
        <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" /> Loading your client dashboard...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error || "Could not load your client dashboard."}
      </div>
    );
  }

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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
          <div className="flex items-center gap-2 text-[#2f5d57]">
            <Users className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Allocated staff</span>
          </div>
          <p className="mt-3 font-display text-3xl text-[#243332]">{allocations.length}</p>
          <p className="mt-1 text-xs text-[#7a8683]">{activeAllocations.length} currently active</p>
        </div>
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
          <div className="flex items-center gap-2 text-[#2f5d57]">
            <MessageSquare className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Feedback &amp; complaints</span>
          </div>
          <p className="mt-3 font-display text-3xl text-[#243332]">{feedback.length}</p>
          <p className="mt-1 text-xs text-[#7a8683]">{pendingFeedback} awaiting superadmin review</p>
        </div>
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
          <div className="flex items-center gap-2 text-[#2f5d57]">
            <FileText className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Staffing requests</span>
          </div>
          <p className="mt-3 font-display text-3xl text-[#243332]">{requests.length}</p>
          <p className="mt-1 text-xs text-[#7a8683]">Requests submitted with your email</p>
        </div>
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
          <div className="flex items-center gap-2 text-[#2f5d57]">
            <Building2 className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">Account</span>
          </div>
          <p className="mt-3 truncate font-display text-xl text-[#243332]">{data.profile.fullName || "Client account"}</p>
          <p className="mt-1 truncate text-xs text-[#7a8683]">{data.profile.email || "—"}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-xl border border-[#e6e0d8] bg-white p-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            const count = t.key === "staff" ? allocations.length : t.key === "feedback" ? feedback.length : requests.length;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  tab === t.key ? "bg-[#e7efed] text-[#23413d]" : "text-[#5f6d6a] hover:text-[#23413d]"
                }`}
              >
                <Icon className="h-4 w-4" /> {t.label}
                <span className="rounded-full bg-white/80 px-2 text-xs">{count}</span>
              </button>
            );
          })}
        </div>
        <Button variant="outline" size="sm" onClick={() => void load(true)} disabled={refreshing || submitting}>
          {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Refresh
        </Button>
      </div>

      {tab === "staff" && (
        <div className="space-y-4">
          {allocations.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d9d3ca] bg-white p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f1eeea] text-[#5f6d6a]">
                <Users className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-[#243332]">No staff allocated to you yet</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#6a7a77]">
                When the Beryl superadmin allocates staff to your account, they will appear here with their role, work
                location and status.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {allocations.map((a) => {
                const inactive = INACTIVE_ALLOCATION.includes(String(a.status || "active"));
                return (
                  <article
                    key={a.id}
                    className={`rounded-2xl border bg-white p-5 ${inactive ? "border-[#eee8e0] opacity-80" : "border-[#e6e0d8]"}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#dfeae7] text-sm font-bold text-[#2f5d57]">
                          {(a.staffName || "S").slice(0, 1).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-xl text-[#243332]">{a.staffName || "Staff member"}</h3>
                          <p className="text-sm text-[#5f6d6a]">
                            {[a.position, a.staffJobTitle].filter(Boolean).join(" · ") || a.staffDepartment || "Allocated staff"}
                          </p>
                          {a.staffCode && <p className="mt-0.5 text-xs text-[#8a9592]">Staff code: {a.staffCode}</p>}
                        </div>
                      </div>
                      <StatusPill value={a.status || "active"} />
                    </div>

                    <dl className="mt-4 grid gap-3 rounded-xl border border-[#eee8e0] bg-[#fcfaf7] p-4 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8a9592]">Work location</dt>
                        <dd className="mt-1 flex items-start gap-1.5 text-[#2f3a38]">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 flex-none text-[#4f7f76]" /> {a.workLocation || "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8a9592]">Start date</dt>
                        <dd className="mt-1 flex items-center gap-1.5 text-[#2f3a38]">
                          <Clock3 className="h-3.5 w-3.5 flex-none text-[#4f7f76]" /> {fmtDate(a.startDate)}
                          {a.endDate ? <span className="text-xs text-[#8a9592]">→ {fmtDate(a.endDate)}</span> : null}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8a9592]">Phone</dt>
                        <dd className="mt-1 flex items-center gap-1.5 text-[#2f3a38]">
                          <Phone className="h-3.5 w-3.5 flex-none text-[#4f7f76]" /> {a.staffPhone || "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8a9592]">Email</dt>
                        <dd className="mt-1 flex items-center gap-1.5 truncate text-[#2f3a38]">
                          <Mail className="h-3.5 w-3.5 flex-none text-[#4f7f76]" /> {a.staffEmail || "—"}
                        </dd>
                      </div>
                    </dl>

                    {a.notes && (
                      <p className="mt-3 whitespace-pre-wrap rounded-xl border border-[#e6e0d8] bg-white p-3 text-sm leading-7 text-[#4d5b59]">
                        {a.notes}
                      </p>
                    )}
                    <p className="mt-3 text-xs text-[#8a9592]">Allocated {fmtDateTime(a.createdAt)}</p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === "feedback" && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
          <form onSubmit={submitFeedback} className="h-fit rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <div className="flex items-center gap-2">
              <Send className="h-4 w-4 text-[#2f5d57]" />
              <h2 className="font-display text-2xl text-[#243332]">Send feedback or complaint</h2>
            </div>
            <p className="mt-1 text-sm leading-6 text-[#6a7a77]">
              Share feedback or raise a complaint about the staff allocated to you. It goes straight to the Beryl
              superadmin for review.
            </p>

            <div className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="feedbackType">Type</Label>
                <select
                  id="feedbackType"
                  className={selectClass}
                  value={form.feedbackType}
                  onChange={(e) => setForm({ ...form, feedbackType: e.target.value })}
                >
                  <option value="feedback">Feedback</option>
                  <option value="complaint">Complaint</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="feedbackStaff">Related staff (optional)</Label>
                <select
                  id="feedbackStaff"
                  className={selectClass}
                  value={form.staffId}
                  onChange={(e) => setForm({ ...form, staffId: e.target.value })}
                >
                  <option value="">General feedback (no specific staff)</option>
                  {staffOptions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                      {s.jobTitle ? ` — ${s.jobTitle}` : ""}
                    </option>
                  ))}
                </select>
                {staffOptions.length === 0 && (
                  <p className="text-xs text-[#8a9592]">You can still send general feedback or a complaint.</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="feedbackSubject">Subject</Label>
                <Input
                  id="feedbackSubject"
                  required
                  minLength={3}
                  maxLength={160}
                  placeholder="e.g. Excellent care for my mother"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="feedbackMessage">Message</Label>
                <Textarea
                  id="feedbackMessage"
                  required
                  rows={5}
                  maxLength={4000}
                  placeholder="Tell the superadmin what happened or what you would like us to know..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>
              {formError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 flex-none" /> <span>{formError}</span>
                </div>
              )}
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send to superadmin
              </Button>
            </div>
          </form>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl text-[#243332]">Your feedback history</h2>
              <span className="text-xs text-[#7a8683]">{feedback.length} sent</span>
            </div>
            {feedback.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#d9d3ca] bg-white p-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f1eeea] text-[#5f6d6a]">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#243332]">No feedback sent yet</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-7 text-[#6a7a77]">
                  Use the form to send feedback or a complaint to the superadmin. Replies and status updates will appear
                  here.
                </p>
              </div>
            ) : (
              feedback.map((f) => {
                const isComplaint = String(f.feedbackType || "feedback") === "complaint";
                return (
                  <article key={f.id} className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em]">
                          <span
                            className={`rounded-full px-2.5 py-1 ${
                              isComplaint ? "bg-[#f9ecec] text-[#a44f4f]" : "bg-[#eaf0f6] text-[#4f6d8a]"
                            }`}
                          >
                            {isComplaint ? "Complaint" : "Feedback"}
                          </span>
                          {f.reference && (
                            <span className="rounded-full bg-[#f1eeea] px-2.5 py-1 tracking-normal text-[#5f6d6a]">
                              {f.reference}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 tracking-normal normal-case text-[#8a9592]">
                            <Clock3 className="h-3.5 w-3.5" /> {fmtDateTime(f.createdAt)}
                          </span>
                        </div>
                        <h3 className="mt-2 font-display text-xl text-[#243332]">{f.subject || "Feedback"}</h3>
                        {f.staffName && (
                          <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#6a7a77]">
                            <UserRound className="h-3.5 w-3.5" /> About {f.staffName}
                            {f.staffJobTitle ? ` (${f.staffJobTitle})` : ""}
                          </p>
                        )}
                      </div>
                      <StatusPill value={f.status || "submitted"} />
                    </div>
                    <p className="mt-3 whitespace-pre-wrap rounded-xl border border-[#eee8e0] bg-[#faf8f5] p-4 text-sm leading-7 text-[#3f4d4b]">
                      {f.message || "—"}
                    </p>
                    {f.reviewNote && (
                      <div className="mt-3 rounded-xl border border-[#cfe3d8] bg-[#f3f9f5] p-3 text-sm text-[#2f5d57]">
                        <span className="font-semibold">Superadmin response:</span> {f.reviewNote}
                        {f.reviewedAt && (
                          <span className="mt-1 block text-xs text-[#5f7a72]">{fmtDateTime(f.reviewedAt)}</span>
                        )}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}

      {tab === "requests" && (
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
          <h2 className="font-display text-2xl text-[#243332]">Your staffing requests</h2>
          <p className="mt-1 text-sm text-[#6a7a77]">Requests submitted with your account email.</p>
          <div className="mt-5 space-y-3">
            {requests.length === 0 ? (
              <p className="py-6 text-sm text-[#7a8683]">No staffing requests found for your account yet.</p>
            ) : (
              requests.map((r) => (
                <div
                  key={String(r.id || r.reference)}
                  className="flex items-center justify-between gap-4 rounded-xl border border-[#eee8e0] px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#2f3a38]">
                      {String(r.positionNeeded || r.position_needed || r.position || "Staffing request")}
                    </p>
                    <p className="truncate text-xs text-[#7a8683]">
                      {String(r.fullName || r.full_name || "")} · {String(r.reference || "")} ·{" "}
                      {String(r.createdAt || r.created_at || "").slice(0, 10)}
                    </p>
                  </div>
                  <StatusPill value={String(r.status || "request_received")} />
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
