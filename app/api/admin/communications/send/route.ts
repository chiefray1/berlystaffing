import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { getOrgId } from "@/lib/services/store";
import { sendEmail, isEmailConfigured, wrapEmailHtml } from "@/lib/integrations/email";
import { sendWhatsApp, isWhatsAppConfigured } from "@/lib/integrations/whatsapp";
import { logAudit } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  return NextResponse.json({
    email: { configured: isEmailConfigured() },
    whatsapp: { configured: isWhatsAppConfigured() },
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => ({}));
  const channel = String(body.channel || "email");
  const recipient = String(body.recipient || "").trim();
  const subject = String(body.subject || "").trim();
  const message = String(body.message || "").trim();

  if (!recipient) return NextResponse.json({ error: "Recipient is required." }, { status: 400 });
  if (!message) return NextResponse.json({ error: "Message is required." }, { status: 400 });
  if (channel === "email" && !subject) return NextResponse.json({ error: "Subject is required for email." }, { status: 400 });
  if (!["email", "whatsapp"].includes(channel)) return NextResponse.json({ error: "Unsupported channel." }, { status: 400 });

  const result = channel === "email"
    ? await sendEmail({
        to: recipient,
        subject,
        html: wrapEmailHtml(subject || "Message from Beryl", message.replace(/\n/g, "<br/>")),
        text: message,
      })
    : await sendWhatsApp(recipient, message);

  if (isSupabaseAdminConfigured()) {
    try {
      const admin = createAdminClient();
      const orgId = await getOrgId(admin);
      await admin.from("communications").insert({
        organization_id: orgId,
        recipient,
        channel,
        subject: subject || null,
        message,
        status: result.ok ? "sent" : "failed",
        related_type: body.relatedType || null,
        related_id: body.relatedId || null,
        created_by: auth.profile?.id ?? null,
      });
    } catch {
      // logging failure should not hide the send result
    }
  }

  await logAudit({
    action: `communication.${result.ok ? "sent" : "failed"}`,
    entityType: "communications",
    actorId: auth.profile?.id ?? null,
    actorEmail: auth.profile?.email ?? null,
    details: { channel, recipient, subject, provider: result.provider, error: result.error ?? null },
  });

  return NextResponse.json({
    ok: result.ok,
    provider: result.provider,
    error: result.error ?? null,
  }, { status: result.ok ? 200 : 502 });
}
