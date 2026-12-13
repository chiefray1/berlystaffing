/**
 * Server-only WhatsApp Cloud API adapter.
 * Configure with WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID.
 * Recipients must be in international format without "+".
 */

export function isWhatsAppConfigured() {
  return Boolean((process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN) && process.env.WHATSAPP_PHONE_NUMBER_ID);
}

export async function sendWhatsApp(to: string, body: string): Promise<{ ok: boolean; provider: string; error?: string }> {
  if (!isWhatsAppConfigured()) {
    console.info("[whatsapp] not configured, skipping message to", to);
    return { ok: false, provider: "none", error: "WhatsApp is not configured (WHATSAPP_ACCESS_TOKEN / WHATSAPP_PHONE_NUMBER_ID)." };
  }

  const phone = to.replace(/[^0-9]/g, "").replace(/^0/, "234");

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
