import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/guards";
import { logAudit } from "@/lib/services/audit";
import {
  createDispatch,
  deleteDispatch,
  dispatchConfig,
  listDispatches,
} from "@/lib/services/document-dispatch";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const engagementSchema = z.object({
  position: z.string().trim().max(200).optional().default(""),
  clientName: z.string().trim().max(200).optional().default(""),
  staffName: z.string().trim().max(200).optional().default(""),
  location: z.string().trim().max(250).optional().default(""),
  startDate: z.string().trim().max(40).optional().default(""),
  monthlySalary: z.string().trim().max(100).optional().default(""),
  workHours: z.string().trim().max(200).optional().default(""),
  offDays: z.string().trim().max(200).optional().default(""),
  notes: z.string().trim().max(4000).optional().default(""),
});

const createSchema = z.object({
  audience: z.enum(["client", "staff"]),
  recipientName: z.string().trim().min(2).max(160),
  recipientEmail: z.string().trim().email().max(200).optional().or(z.literal("")),
  recipientPhone: z.string().trim().max(40).optional().default(""),
  subject: z.string().trim().max(250).optional().default(""),
  letterBody: z.string().trim().max(30000).optional().default(""),
  engagement: engagementSchema,
  documentIds: z.array(z.string().uuid()).min(1).max(30),
  channels: z.array(z.enum(["email", "whatsapp", "sms"])).min(1),
  sendNow: z.boolean().optional().default(true),
  relatedType: z.string().trim().max(60).optional().default(""),
  relatedId: z.string().uuid().optional(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const items = await listDispatches();
    return NextResponse.json({ items, config: dispatchConfig() });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not load dispatches." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createSchema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first ? `${first.path.join(".") || "Request"}: ${first.message}` : "Invalid request." },
      { status: 400 },
    );
  }

  const input = parsed.data;
  if (!input.recipientPhone?.trim() && !input.recipientEmail?.trim()) {
    return NextResponse.json(
      { error: "Add at least an email address or phone number for the recipient." },
      { status: 400 },
    );
  }

  try {
    const result = await createDispatch(
      {
        audience: input.audience,
        recipientName: input.recipientName,
        recipientEmail: input.recipientEmail || "",
        recipientPhone: input.recipientPhone || "",
        subject: input.subject,
        letterBody: input.letterBody,
        engagement: input.engagement,
        documentIds: input.documentIds,
        channels: input.channels,
        sendNow: input.sendNow,
        relatedType: input.relatedType,
        relatedId: input.relatedId,
      },
      { id: auth.profile?.id ?? null, email: auth.profile?.email ?? null },
      req.nextUrl.origin,
    );
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create the dispatch." },
      { status: 400 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  try {
    const removed = await deleteDispatch(id);
    if (!removed) return NextResponse.json({ error: "Dispatch not found." }, { status: 404 });
    await logAudit({
      action: "document_dispatch.deleted",
      entityType: "document_dispatches",
      entityId: id,
      actorId: auth.profile?.id ?? null,
      actorEmail: auth.profile?.email ?? null,
      details: {},
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not delete the dispatch." },
      { status: 500 },
    );
  }
}
