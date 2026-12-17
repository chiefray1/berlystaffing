/**
 * Server-only email adapter. Configure with:
 *   RESEND_API_KEY, EMAIL_FROM, EMAIL_REPLY_TO
 * If not configured, messages are logged and reported as "not_sent" so the
 * platform keeps working in demo mode.
 */

export type EmailAttachment = {
  filename: string;
  /** Base64-encoded file contents. */
  content: string;
  contentType?: string;
};

export type EmailMessage = {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
  attachments?: EmailAttachment[];
};

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendEmail(message: EmailMessage): Promise<{ ok: boolean; provider: string; error?: string }> {
  if (!isEmailConfigured()) {
    console.info("[email] not configured, skipping:", message.subject, "->", message.to);
    return { ok: false, provider: "none", error: "Email provider is not configured (RESEND_API_KEY / EMAIL_FROM)." };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: Array.isArray(message.to) ? message.to : [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        reply_to: message.replyTo || process.env.EMAIL_REPLY_TO || undefined,
        attachments: message.attachments?.length
          ? message.attachments.map((attachment) => ({
              filename: attachment.filename,
              content: attachment.content,
              ...(attachment.contentType ? { content_type: attachment.contentType } : {}),
            }))
          : undefined,
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return { ok: false, provider: "resend", error: `Resend error ${res.status}: ${body.slice(0, 300)}` };
    }
    return { ok: true, provider: "resend" };
  } catch (error) {
    return { ok: false, provider: "resend", error: error instanceof Error ? error.message : "Unknown email error" };
  }
}

export function wrapEmailHtml(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f6f3ee;font-family:Segoe UI,Arial,sans-serif;color:#243332">
  <div style="max-width:600px;margin:0 auto;padding:32px 20px">
    <div style="background:#ffffff;border:1px solid #e6e0d8;border-radius:20px;overflow:hidden">
      <div style="background:#2f5d57;padding:20px 28px;color:#ffffff;font-size:15px;letter-spacing:0.08em;text-transform:uppercase">Beryl Technology Ltd.</div>
      <div style="padding:28px">
        <h1 style="margin:0 0 16px;font-size:24px;color:#223332">${title}</h1>
        <div style="font-size:15px;line-height:1.7;color:#46524f">${body}</div>
      </div>
      <div style="padding:16px 28px;border-top:1px solid #e6e0d8;font-size:12px;color:#7a8683">
        Beryl Technology Ltd. · 0903 390 5066 · beryldomestics@gmail.com
      </div>
    </div>
  </div></body></html>`;
}
