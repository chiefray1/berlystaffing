/**
 * Server-only SMS adapter with Nigerian-first Termii support and a Twilio
 * fallback. Configure one of:
 *   TERMII_API_KEY + TERMII_SENDER_ID
 *   TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN + TWILIO_FROM_NUMBER
 * If neither is configured, callers receive provider "none" so the dashboard
 * can offer a manual SMS / WhatsApp fallback without breaking.
 */

export function isSmsConfigured() {
  return Boolean(
    (process.env.TERMII_API_KEY && process.env.TERMII_SENDER_ID) ||
      (process.env.TWILIO_ACCOUNT_SID &&
        process.env.TWILIO_AUTH_TOKEN &&
        process.env.TWILIO_FROM_NUMBER),
  );
}

export function smsProvider() {
  if (process.env.TERMII_API_KEY && process.env.TERMII_SENDER_ID) return "termii";
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_FROM_NUMBER
  ) {
    return "twilio";
  }
  return "none";
}

function internationalPhone(to: string) {
  const digits = to.replace(/\D/g, "");
  if (digits.startsWith("234")) return `+${digits}`;
  if (digits.startsWith("0")) return `+234${digits.slice(1)}`;
  if (digits.startsWith("1") && digits.length === 11) return `+${digits}`;
  return digits.startsWith("+") ? digits : `+${digits}`;
}

async function sendTermii(to: string, body: string) {
  const res = await fetch("https://api.ng.termii.com/api/sms/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: process.env.TERMII_API_KEY,
      to: internationalPhone(to).replace(/^\+/, ""),
      from: process.env.TERMII_SENDER_ID,
      sms: body,
      type: "plain",
      channel: process.env.TERMII_CHANNEL || "generic",
    }),
  });
  const text = await res.text().catch(() => "");
  if (!res.ok) {
    return { ok: false, provider: "termii", error: `Termii error ${res.status}: ${text.slice(0, 300)}` };
  }
  return { ok: true, provider: "termii" };
}

async function sendTwilio(to: string, body: string) {
  const sid = process.env.TWILIO_ACCOUNT_SID as string;
  const token = process.env.TWILIO_AUTH_TOKEN as string;
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      To: internationalPhone(to),
      From: process.env.TWILIO_FROM_NUMBER as string,
      Body: body,
    }),
  });
  const text = await res.text().catch(() => "");
  if (!res.ok) {
    return { ok: false, provider: "twilio", error: `Twilio error ${res.status}: ${text.slice(0, 300)}` };
  }
  return { ok: true, provider: "twilio" };
}

export async function sendSms(
  to: string,
  body: string,
): Promise<{ ok: boolean; provider: string; error?: string }> {
  const provider = smsProvider();
  if (provider === "none") {
    console.info("[sms] not configured, skipping message to", to);
    return {
      ok: false,
      provider: "none",
      error: "SMS is not configured (TERMII_API_KEY / TERMII_SENDER_ID or TWILIO_*).",
    };
  }

  try {
    return provider === "termii" ? await sendTermii(to, body) : await sendTwilio(to, body);
  } catch (error) {
    return {
      ok: false,
      provider,
      error: error instanceof Error ? error.message : "Unknown SMS error",
    };
  }
}
