"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import {
  AlertCircle, CheckCircle2, Clock3, FileText, Loader2, MessageSquare, Phone, RefreshCw, RotateCcw, UserRound,
} from "lucide-react";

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
  clientUserId?: string | null;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  staffName?: string | null;
  staffJobTitle?: string | null;
  reviewerName?: string | null;
};

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "submitted", label: "Awaiting review" },
  { key: "under_review", label: "Under review" },
  { key: "resolved", label: "Resolved" },
];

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

export default function ClientFeedbackClient() {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await fetch("/api/admin/client-feedback", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not load client feedback.");
      const list: Feedback[] = Array.isArray(json.feedback) ? json.feedback : [];
      setFeedback(list);
      setConfigured(json.configured !== false);
      setNotes((prev) => {
        const next = { ...prev };
        for (const f of list) if (!(f.id in next)) next[f.id] = f.reviewNote || "";
        return next;
      });
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load client feedback.");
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

  const counts = useMemo(() => {
    const base: Record<string, number> = { all: feedback.length, submitted: 0, under_review: 0, resolved: 0 };
    for (const f of feedback) {
      const s = String(f.status || "submitted");
      base[s] = (base[s] || 0) + 1;
    }
    return base;
  }, [feedback]);

  const filtered = useMemo(
    () =>
      feedback.filter((f) => {
        const statusOk = statusFilter === "all" || String(f.status || "submitted") === statusFilter;
        const typeOk = typeFilter === "all" || String(f.feedbackType || "feedback") === typeFilter;
        return statusOk && typeOk;
      }),
    [feedback, statusFilter, typeFilter],
  );

  async function update(f: Feedback, status: "submitted" | "under_review" | "resolved") {
    setBusyId(f.id);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/client-feedback", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: f.id, status, reviewNote: notes[f.id] || "" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not update the feedback.");
      const label = status === "under_review" ? "under review" : status === "resolved" ? "resolved" : "reopened";
      setNotice(
        `Feedback "${f.subject || f.reference || ""}" from ${f.clientName || "client"} was marked ${label}. The client has been notified.`,
      );
      await load(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the feedback.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashboardShell
      title="Client Feedback & Complaints"
      description="Feedback and complaints sent by clients from their client dashboard. Review, add a response note and update the status to notify the client."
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
        {!configured && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">
            Supabase is not configured, so client feedback is unavailable on this deployment.
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6e0d8] bg-white p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setStatusFilter(f.key)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  statusFilter === f.key ? "bg-[#e7efed] text-[#23413d]" : "text-[#5f6d6a] hover:bg-[#f5f2ed]"
                }`}
              >
                {f.label}
                <span className="rounded-full bg-white/80 px-2 text-xs text-[#5f6d6a]">{counts[f.key] || 0}</span>
              </button>
            ))}
          </div>
          <select
            aria-label="Filter by feedback type"
            className="h-9 rounded-lg border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38]"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All types</option>
            <option value="feedback">Feedback</option>
            <option value="complaint">Complaints</option>
          </select>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-10 text-center text-sm text-[#7a8683]">
            <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading client feedback...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d9d3ca] bg-white p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f1eeea] text-[#5f6d6a]">
              <MessageSquare className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#243332]">
              {feedback.length === 0 ? "No client feedback yet" : "No feedback matches these filters"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#6a7a77]">
              {feedback.length === 0
                ? "When a client sends feedback or a complaint from their client dashboard (/client-portal), it will appear here for review."
                : "Try another status or type filter."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((f) => {
              const status = String(f.status || "submitted");
              const isComplaint = String(f.feedbackType || "feedback") === "complaint";
              const busy = busyId === f.id;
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
                      <h2 className="mt-2 font-display text-2xl text-[#243332]">{f.subject || "Client feedback"}</h2>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#5f6d6a]">
                        <span>
                          From <span className="font-medium text-[#31403e]">{f.clientName || "Client"}</span>
                          {f.clientEmail ? ` (${f.clientEmail})` : ""}
                        </span>
                        {f.clientPhone && (
                          <span className="inline-flex items-center gap-1 text-xs text-[#7a8683]">
                            <Phone className="h-3.5 w-3.5" /> {f.clientPhone}
                          </span>
                        )}
                      </p>
                    </div>
                    <StatusPill value={status} />
                  </div>

                  {f.staffName && (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#f1eeea] px-3 py-1 text-xs text-[#5f6d6a]">
                      <UserRound className="h-3.5 w-3.5" /> About {f.staffName}
                      {f.staffJobTitle ? ` (${f.staffJobTitle})` : ""}
                    </p>
                  )}

                  <p className="mt-3 whitespace-pre-wrap rounded-xl border border-[#eee8e0] bg-[#faf8f5] p-4 text-sm leading-7 text-[#3f4d4b]">
                    {f.message || "—"}
                  </p>

                  {f.reviewedAt && (
                    <p className="mt-3 text-xs text-[#7a8683]">
                      Last reviewed: {fmtDateTime(f.reviewedAt)}
                      {f.reviewerName ? ` by ${f.reviewerName}` : ""}
                    </p>
                  )}

                  <div className="mt-4 rounded-xl border border-[#e6e0d8] p-4">
                    <label htmlFor={`fb-note-${f.id}`} className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">
                      Response note (sent to the client with your status update)
                    </label>
                    <Textarea
                      id={`fb-note-${f.id}`}
                      rows={2}
                      maxLength={2000}
                      className="mt-2"
                      placeholder="Optional reply or resolution note for the client..."
                      value={notes[f.id] ?? ""}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [f.id]: e.target.value }))}
                    />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-[#7a8683]">
                        {status === "submitted"
                          ? "This feedback is awaiting your review."
                          : status === "under_review"
                            ? "This feedback is marked as under review."
                            : "This feedback has been resolved."}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {status !== "submitted" && (
                          <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => void update(f, "submitted")}>
                            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCcw className="h-3.5 w-3.5" />} Reopen
                          </Button>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={busy || status === "under_review"}
                          onClick={() => void update(f, "under_review")}
                        >
                          {busy ? <FileText className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />} Mark under review
                        </Button>
                        <Button type="button" size="sm" disabled={busy || status === "resolved"} onClick={() => void update(f, "resolved")}>
                          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />} Resolve
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
