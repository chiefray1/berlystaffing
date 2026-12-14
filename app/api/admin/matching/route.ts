import { NextRequest, NextResponse } from "next/server";
import { listRecords, findRecord, saveRecord } from "@/lib/services/store";
import { requireAdminApi } from "@/lib/auth/guards";
import { logAudit } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

const STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "this", "that", "have", "has", "must", "will",
  "able", "role", "job", "work", "years", "year", "experience", "candidate", "required",
  "require", "requirements", "responsibilities", "should", "plus", "good", "strong", "our",
]);

type Row = Record<string, unknown>;

function words(value: unknown): string[] {
  return String(value ?? "")
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

function text(value: unknown): string {
  return String(value ?? "").toLowerCase();
}

function locationScore(request: Row, candidate: Row): { score: number; reason: string } {
  const wanted = words(request.location).concat(words(request.staffingArea));
  const has = new Set([
    ...words(candidate.location),
    ...words(candidate.city),
    ...words(candidate.state),
    ...words(candidate.preferredLocation),
  ]);
  if (wanted.length === 0) return { score: 10, reason: "No location requirement recorded" };
  const matches = wanted.filter((w) => has.has(w));
  if (matches.length > 0) return { score: 20, reason: `Location matches (${matches.slice(0, 2).join(", ")})` };
  if (text(candidate.location).includes("nigeria") || has.size === 0) return { score: 10, reason: "Location not confirmed" };
  return { score: 4, reason: "Different location — confirm willingness to travel" };
}

function availabilityScore(request: Row, candidate: Row): { score: number; reason: string } {
  const timeframe = text(request.timeframe);
  const availability = text(candidate.availability);
  if (!availability) return { score: 5, reason: "Availability not recorded" };
  if (availability.includes("immediate")) return { score: 10, reason: "Available immediately" };
  if (timeframe.includes("immediate") || timeframe.includes("urgent")) {
    return availability.includes("week") ? { score: 8, reason: "Available within weeks" } : { score: 4, reason: "Availability may not meet the requested start" };
  }
  if (availability.includes("flexible")) return { score: 9, reason: "Flexible availability" };
  return { score: 7, reason: `Availability: ${String(candidate.availability)}` };
}

function scoreCandidate(request: Row, candidate: Row) {
  const roleNeed = words([
    request.position,
    request.positionNeeded,
    request.staffingArea,
    request.details,
  ].filter(Boolean).join(" "));

  const candidateRoleText = text([
    candidate.preferredRoles,
    candidate.experienceSummary,
    candidate.qualifications,
    candidate.skills,
  ].filter(Boolean).join(" "));

  const roleMatches = Array.from(new Set(roleNeed.filter((w) => candidateRoleText.includes(w))));
  const roleScore = roleNeed.length === 0 ? 18 : Math.min(35, Math.round((roleMatches.length / Math.min(roleNeed.length, 8)) * 35));

  const requirementText = [
    request.position,
    request.details,
    request.responsibilities,
    request.specialRequirements,
    request.budgetRange,
  ].filter(Boolean).join(" ");

  const skillNeed = words(requirementText);
  const skillText = text([
    candidate.skills,
    candidate.experienceSummary,
    candidate.qualifications,
    candidate.notes,
  ].filter(Boolean).join(" "));
  const skillMatches = Array.from(new Set(skillNeed.filter((w) => skillText.includes(w))));
  const skillScore = skillNeed.length === 0 ? 15 : Math.min(30, Math.round((skillMatches.length / Math.min(skillNeed.length, 10)) * 30));

  const location = locationScore(request, candidate);
  const availability = availabilityScore(request, candidate);
  const completeness = [candidate.cvUrl, candidate.email, candidate.phone, candidate.skills].filter(Boolean).length;
  const completenessScore = Math.round((completeness / 4) * 5);

  const score = Math.min(100, roleScore + skillScore + location.score + availability.score + completenessScore);

  const highlights = [
    ...roleMatches.slice(0, 3).map((m) => `role: ${m}`),
    ...skillMatches.slice(0, 3).map((m) => `skill: ${m}`),
    location.reason,
    availability.reason,
  ];

  const gaps = [
    roleMatches.length === 0 ? "No direct role keyword match" : "",
    skillMatches.length === 0 ? "Skills not evidenced in profile" : "",
    !candidate.cvUrl ? "No CV on file" : "",
    !candidate.availability ? "Availability unknown" : "",
  ].filter(Boolean);

  return {
    candidateId: candidate.id,
    candidateName: candidate.fullName ?? candidate.full_name ?? "Unnamed candidate",
    email: candidate.email ?? null,
    phone: candidate.phone ?? null,
    location: candidate.location ?? candidate.city ?? null,
    status: candidate.status ?? null,
    availability: candidate.availability ?? null,
    expectedSalary: candidate.expectedSalary ?? null,
    score,
    rationale: [
      highlights.slice(0, 4).join("; "),
      gaps.length ? `Gaps: ${gaps.join("; ")}` : "No major gaps detected",
    ].join(". "),
    matchedOn: {
      role: roleMatches.slice(0, 5),
      skills: skillMatches.slice(0, 5),
    },
  };
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const requestId = searchParams.get("requestId");
    if (!requestId) return NextResponse.json({ error: "requestId is required" }, { status: 400 });

    const staffingRequest = await findRecord("staffing_requests", requestId);
    if (!staffingRequest) return NextResponse.json({ error: "Staffing request not found" }, { status: 404 });

    const [candidates, existing] = await Promise.all([
      listRecords("candidates"),
      listRecords("candidate_matches").catch(() => [] as Row[]),
    ]);

    const scored = candidates
      .filter((c) => !["rejected", "withdrawn", "archived", "inactive"].includes(text(c.status)))
      .map((c) => scoreCandidate(staffingRequest, c))
      .sort((a, b) => b.score - a.score);

    const saved = new Map(
      existing
        .filter((m) => String(m.staffingRequestId) === requestId)
        .map((m) => [String(m.candidateId), m]),
    );

    return NextResponse.json({
      request: {
        id: staffingRequest.id,
        fullName: staffingRequest.fullName,
        companyName: staffingRequest.companyName,
        position: staffingRequest.position ?? staffingRequest.positionNeeded,
        location: staffingRequest.location,
        timeframe: staffingRequest.timeframe,
        quantity: staffingRequest.quantity,
        status: staffingRequest.status,
      },
      matches: scored.map((m) => {
        const record = saved.get(String(m.candidateId));
        return {
          ...m,
          saved: Boolean(record),
          savedStatus: record?.status ?? null,
          savedId: record?.id ?? null,
        };
      }),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not compute matches";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const requestId = String(body.staffingRequestId ?? "");
    const candidateId = String(body.candidateId ?? "");
    const score = Number(body.score ?? 0);
    if (!requestId || !candidateId) {
      return NextResponse.json({ error: "staffingRequestId and candidateId are required" }, { status: 400 });
    }

    const record = await saveRecord("candidate_matches", {
      staffingRequestId: requestId,
      candidateId,
      score: Number.isFinite(score) ? Math.max(0, Math.min(100, score)) : null,
      rationale: typeof body.rationale === "string" ? body.rationale.slice(0, 2000) : null,
      status: typeof body.status === "string" ? body.status : "suggested",
      createdBy: auth.profile?.id ?? null,
    });

    await logAudit({
      action: "match.saved",
      entityType: "candidate_matches",
      entityId: String(record.id),
      actorEmail: auth.profile?.email ?? null,
      actorId: auth.profile?.id ?? null,
      details: { staffingRequestId: requestId, candidateId },
    });

    return NextResponse.json({ ok: true, item: record });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save the match";
    const duplicate = message.includes("duplicate key");
    return NextResponse.json({ error: duplicate ? "This candidate is already matched to that request." : message }, { status: duplicate ? 409 : 500 });
  }
}
