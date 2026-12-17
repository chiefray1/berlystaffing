import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/guards";
import { sendDispatch } from "@/lib/services/document-dispatch";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const schema = z.object({
  channels: z
    .array(z.enum(["email", "whatsapp", "sms"]))
    .min(1)
    .optional(),
});

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const { id } = await ctx.params;

  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Choose at least one channel." }, { status: 400 });
  }

  try {
    const result = await sendDispatch(
      id,
      parsed.data.channels ?? ["email", "whatsapp", "sms"],
      { id: auth.profile?.id ?? null, email: auth.profile?.email ?? null },
      req.nextUrl.origin,
    );
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not send the dispatch." },
      { status: 400 },
    );
  }
}
