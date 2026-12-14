"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Mail, MapPin, RefreshCw, Search, Sparkles, Target, UserCheck } from "lucide-react";

type Row = Record<string, unknown>;

type Match = {
  candidateId: string;
  candidateName: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  status: string | null;
  availability: string | null;
  expectedSalary: string | null;
  score: number;
  rationale: string;
  matchedOn: { role: string[]; skills: string[] };
  saved: boolean;
  savedStatus: string | null;
  savedId: string | null;
};

type RequestSummary = {
  id: string;
  fullName: string | null;
  companyName: string | null;
  position: string | null;
  location: string | null;
  timeframe: string | null;
  quantity: number | null;
  status: string | null;
};

const selectClass =
  "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

function text(value: unknown) {
  return value == null || value === "" ? "—" : String(value);
}

function scoreTone(score: number) {
  if (score >= 75) return { bar: "bg-[#2f7a63]", label: "Strong match", text: "text-[#2f7a63]" };
  if (score >= 55) return { bar: "bg-[#b98a3c]", label: "Possible match", text: "text-[#a6772c]" };
  return { bar: "bg-[#b06a5a]", label: "Needs review", text: "text-[#a05b4f]" };
}

export function MatchingConsole() {
  const [requests, setRequests] = useState<Row[]>([]);
  const [requestId, setRequestId] = useState("");
  const [request, setRequest] = useState<RequestSummary | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingRequests(true);
      try {
        const res = await fetch("/api/admin/staffing_requests", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load staffing requests.");
        const items = (data.items || []) as Row[];
        if (cancelled) return;
        setRequests(items);
        if (items.length > 0) setRequestId(String(items[0].id));
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load staffing requests.");
      } finally {
        if (!cancelled) setLoadingRequests(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const runMatch = useCallback(async (id: string) => {
    if (!id) return;
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/matching?requestId=${encodeURIComponent(id)}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not compute matches.");
      setRequest(data.request as RequestSummary);
      setMatches((data.matches || []) as Match[]);
    } catch (err) {
      setRequest(null);
      setMatches([]);
      setError(err instanceof Error ? err.message : "Could not compute matches.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!requestId) return;
    const timer = window.setTimeout(() => { void runMatch(requestId); }, 0);
    return () => window.clearTimeout(timer);
  }, [requestId, runMatch]);

  async function saveMatch(match: Match) {
    if (!request) return;
    setSavingId(match.candidateId);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/matching", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staffingRequestId: request.id,
          candidateId: match.candidateId,
          score: match.score,
          rationale: match.rationale,
          status: "suggested",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save the match.");
      setMatches((prev) => prev.map((m) => m.candidateId === match.candidateId
        ? { ...m, saved: true, savedStatus: "suggested", savedId: String(data.item?.id ?? "") }
        : m));
      setNotice(`${match.candidateName} added to the shortlist for this request.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the match.");
    } finally {
      setSavingId("");
    }
  }

  const stats = useMemo(() => {
    const strong = matches.filter((m) => m.score >= 75).length;
    const possible = matches.filter((m) => m.score >= 55 && m.score < 75).length;
    const saved = matches.filter((m) => m.saved).length;
    return { total: matches.length, strong, possible, saved };
  }, [matches]);

  return (
    <DashboardShell
      title="Candidate Matching"
      description="Score candidates against a live staffing request using role, skills, location, availability, and profile completeness. Scores support human judgement — they never auto-place a candidate."
    >
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
          <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="space-y-2">
              <label htmlFor="request" className="text-sm font-medium text-[#556564]">Staffing request</label>
              <select
                id="request"
                className={selectClass}
                value={requestId}
                onChange={(e) => setRequestId(e.target.value)}
                disabled={loadingRequests || requests.length === 0}
              >
                {requests.length === 0 ? <option value="">No staffing requests yet</option> : null}
                {requests.map((r) => (
                  <option key={String(r.id)} value={String(r.id)}>
                    {text(r.reference)} — {text(r.position ?? r.positionNeeded)} for {text(r.companyName ?? r.fullName)}
                  </option>
                ))}
              </select>
            </div>
            <Button variant="outline" onClick={() => void runMatch(requestId)} disabled={!requestId || loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Re-run matching
            </Button>
          </div>

          {request ? (
            <div className="mt-5 grid gap-3 rounded-xl bg-[#f7f4ef] p-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#8a9693]">Request</p>
                <p className="mt-1 text-sm font-medium text-[#2f3a38]">{text(request.position)}</p>
                <p className="text-xs text-[#7a8683]">{text(request.companyName ?? request.fullName)}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#8a9693]">Location</p>
                <p className="mt-1 text-sm text-[#2f3a38]">{text(request.location)}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#8a9693]">Arrangement</p>
                <p className="mt-1 text-sm text-[#2f3a38]">{text(request.timeframe)}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#8a9693]">Positions</p>
                <p className="mt-1 text-sm text-[#2f3a38]">{text(request.quantity ?? 1)}</p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Candidates scored", value: stats.total, icon: Search },
            { label: "Strong matches (75+)", value: stats.strong, icon: Target },
            { label: "Possible matches (55–74)", value: stats.possible, icon: Sparkles },
            { label: "Shortlisted on this request", value: stats.saved, icon: UserCheck },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-[#6a7a77]">{s.label}</p>
                <s.icon className="h-4 w-4 text-[#7a8a86]" />
              </div>
              <p className="mt-1 font-display text-3xl text-[#223332]">{s.value}</p>
            </div>
          ))}
        </div>

        {error && <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        {notice && <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{notice}</div>}

        <div className="space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-12 text-center text-sm text-[#7a8683]">
              <Loader2 className="mx-auto mb-3 h-5 w-5 animate-spin" /> Scoring candidate profiles...
            </div>
          ) : !requestId ? (
            <div className="rounded-2xl border border-dashed border-[#d9d3ca] bg-white p-12 text-center">
              <Target className="mx-auto h-8 w-8 text-[#9aa5a2]" />
              <p className="mt-3 font-display text-2xl text-[#223332]">No staffing requests yet.</p>
              <p className="mt-2 text-sm text-[#667472]">Create a client staffing request to start matching candidates.</p>
              <Button asChild className="mt-5"><Link href="/dashboard/staffing-requests">Open staffing requests</Link></Button>
            </div>
          ) : matches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d9d3ca] bg-white p-12 text-center">
              <Target className="mx-auto h-8 w-8 text-[#9aa5a2]" />
              <p className="mt-3 font-display text-2xl text-[#223332]">No candidates to score.</p>
              <p className="mt-2 text-sm text-[#667472]">Add candidates to the pipeline, then re-run matching.</p>
              <Button asChild className="mt-5"><Link href="/dashboard/candidates">Add candidates</Link></Button>
            </div>
          ) : matches.map((match) => {
            const tone = scoreTone(match.score);
            return (
              <article key={match.candidateId} className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href="/dashboard/candidates" className="font-semibold text-[#243332] hover:text-[#2f5d57]">{match.candidateName}</Link>
                      <Badge className={match.score >= 75 ? "bg-[#e7f1ee] text-[#2f7a63]" : match.score >= 55 ? "bg-[#faf1e2] text-[#a6772c]" : "bg-[#f6ebe8] text-[#a05b4f]"}>
                        {tone.label}
                      </Badge>
                      {match.saved ? <Badge className="bg-[#edf2f0] text-[#4d6a62]">Shortlisted</Badge> : null}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#7a8683]">
                      {match.location ? <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{match.location}</span> : null}
                      {match.email ? <span className="inline-flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{match.email}</span> : null}
                      {match.availability ? <span>Available: {match.availability}</span> : null}
                      {match.expectedSalary ? <span>Expected: {match.expectedSalary}</span> : null}
                    </div>
                    <p className="mt-3 text-sm leading-6 text-[#667472]">{match.rationale}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {match.matchedOn.role.map((m) => <span key={`r-${m}`} className="rounded-full bg-[#f4f1ec] px-2.5 py-1 text-[11px] text-[#556564]">Role · {m}</span>)}
                      {match.matchedOn.skills.map((m) => <span key={`s-${m}`} className="rounded-full bg-[#edf4f2] px-2.5 py-1 text-[11px] text-[#3f615c]">Skill · {m}</span>)}
                    </div>
                  </div>

                  <div className="flex w-full max-w-[220px] flex-col gap-3">
                    <div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-[#8a9693]">Match score</span>
                        <span className={`font-display text-2xl ${tone.text}`}>{match.score}%</span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#eee8e0]">
                        <div className={`h-full rounded-full ${tone.bar}`} style={{ width: `${match.score}%` }} />
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant={match.saved ? "outline" : "default"}
                      disabled={match.saved || savingId === match.candidateId}
                      onClick={() => void saveMatch(match)}
                    >
                      {savingId === match.candidateId ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : match.saved ? "Shortlisted" : "Add to shortlist"}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="rounded-2xl bg-[#f7f4ef] p-4 text-xs leading-6 text-[#7a8683]">
          Matching uses the information recorded on candidate profiles and the staffing request. It is a decision aid only:
          always review the CV, verify references, and obtain candidate consent before sharing profiles with a client.
        </p>
      </div>
    </DashboardShell>
  );
}
