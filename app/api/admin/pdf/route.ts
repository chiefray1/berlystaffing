import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { isPdfConfigured, renderPdf } from "@/lib/integrations/pdf";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  return NextResponse.json({ configured: isPdfConfigured() });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => ({}));
  const html = String(body.html || "").trim();
  const filename = String(body.filename || "beryl-document").replace(/[^a-zA-Z0-9._-]/g, "-");
  if (!html) return NextResponse.json({ error: "html is required." }, { status: 400 });
  if (html.length > 200_000) return NextResponse.json({ error: "Document is too large." }, { status: 413 });

  const result = await renderPdf(html, filename);
  if (!result.ok) {
    return NextResponse.json({ error: result.error, configured: isPdfConfigured() }, { status: isPdfConfigured() ? 502 : 501 });
  }

  return new NextResponse(result.buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}.pdf"`,
    },
  });
}
