/**
 * Server-only WhatsApp Cloud API adapter.
 * Configure with WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID.
 * Recipients must be in international format without "+".
 */

export function isWhatsAppConfigured() {
  return Boolean((process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN) && process.env.WHATSAPP_PHONE_NUMBER_ID);
}

function normalizePhone(to: string) {
  return to.replace(/[^0-9]/g, "").replace(/^0/, "234");
}

export async function sendWhatsAppDocument(
  to: string,
  document: { filename: string; buffer: Buffer; mimeType: string; caption?: string },
): Promise<{ ok: boolean; provider: string; error?: string }> {
  if (!isWhatsAppConfigured()) {
    return { ok: false, provider: "none", error: "WhatsApp is not configured (WHATSAPP_ACCESS_TOKEN / WHATSAPP_PHONE_NUMBER_ID)." };
  }

  const phone = normalizePhone(to);

  try {
    const uploadForm = new FormData();
    uploadForm.append("messaging_product", "whatsapp");
    uploadForm.append(
      "file",
      new Blob([new Uint8Array(document.buffer)], { type: document.mimeType }),
      document.filename,
    );

    const upload = await fetch(
      `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/media`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN}`,
        },
        body: uploadForm,
      },
    );

    if (!upload.ok) {
      const text = await upload.text().catch(() => "");
      return { ok: false, provider: "whatsapp", error: `WhatsApp media upload ${upload.status}: ${text.slice(0, 300)}` };
    }

    const media = (await upload.json()) as { id?: string };
    if (!media.id) {
      return { ok: false, provider: "whatsapp", error: "WhatsApp media upload did not return an id." };
    }

    const res = await fetch(
      `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: phone,
          type: "document",
          document: {
            id: media.id,
            filename: document.filename,
            caption: document.caption || undefined,
          },
        }),
      },
    );

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return { ok: false, provider: "whatsapp", error: `WhatsApp document error ${res.status}: ${text.slice(0, 300)}` };
    }
    return { ok: true, provider: "whatsapp" };
  } catch (error) {
    return { ok: false, provider: "whatsapp", error: error instanceof Error ? error.message : "Unknown WhatsApp error" };
  }
}

export async function sendWhatsApp(to: string, body: string): Promise<{ ok: boolean; provider: string; error?: string }> {
  if (!isWhatsAppConfigured()) {
    console.info("[whatsapp] not configured, skipping message to", to);
    return { ok: false, provider: "none", error: "WhatsApp is not configured (WHATSAPP_ACCESS_TOKEN / WHATSAPP_PHONE_NUMBER_ID)." };
  }

  const phone = normalizePhone(to);

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: phone,
          type: "text",
          text: { preview_url: false, body },
        }),
      },
    );

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return { ok: false, provider: "whatsapp", error: `WhatsApp error ${res.status}: ${text.slice(0, 300)}` };
    }
    return { ok: true, provider: "whatsapp" };
  } catch (error) {
    return { ok: false, provider: "whatsapp", error: error instanceof Error ? error.message : "Unknown WhatsApp error" };
  }
}
