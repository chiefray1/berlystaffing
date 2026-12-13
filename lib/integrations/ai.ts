/**
 * Optional AI adapter (OpenAI-compatible chat completions).
 * Configure with AI_API_KEY, AI_MODEL and optionally AI_BASE_URL.
 * Used for drafting job descriptions, screening summaries, and message drafts.
 */

export function isAiConfigured() {
  return Boolean(process.env.AI_API_KEY && process.env.AI_MODEL);
}

export type AiResult = { ok: boolean; text?: string; error?: string; model?: string };

export async function complete(prompt: string, system?: string): Promise<AiResult> {
  if (!isAiConfigured()) {
    return { ok: false, error: "AI is not configured (AI_API_KEY / AI_MODEL)." };
  }

  const baseUrl = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.AI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL,
        messages: [
          ...(system ? [{ role: "system", content: system }] : []),
          { role: "user", content: prompt },
        ],
        temperature: 0.4,
        max_tokens: 700,
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return { ok: false, error: `AI error ${res.status}: ${text.slice(0, 300)}` };
    }

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    return { ok: true, text, model: process.env.AI_MODEL };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Unknown AI error" };
  }
}
