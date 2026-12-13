import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { complete, isAiConfigured } from "@/lib/integrations/ai";

export const dynamic = "force-dynamic";

const SYSTEM = `You are an assistant for Beryl Technology Ltd., a Nigerian staffing and human capital company.
Write in clear, warm, professional British English. Never invent legal or salary commitments.
Return plain text only.`;

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  return NextResponse.json({ configured: isAiConfigured() });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => ({}));
  const prompt = String(body.prompt || "").trim();
  const kind = String(body.kind || "draft");
  if (!prompt) return NextResponse.json({ error: "Prompt is required." }, { status: 400 });

  const task = kind === "job_description"
    ? `Write a concise job description with overview, responsibilities and requirements for: ${prompt}`
    : kind === "screening_summary"
      ? `Summarise this candidate profile for a recruiter, highlighting fit and gaps: ${prompt}`
      : prompt;

  const result = await complete(task, SYSTEM);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 502 });
  return NextResponse.json({ text: result.text, model: result.model });
}
