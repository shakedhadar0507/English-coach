import "server-only";
import { HttpError } from "@/lib/server/http";
import { getAiConfig } from "./config";

/** Speech-to-text fallback through Google Gemini (free tier), used only when the device's own recognition is unavailable. */
export function transcribeAvailable(): boolean {
  const c = getAiConfig();
  return c.provider === "openai-compatible" && !!c.apiKey && c.baseUrl.includes("generativelanguage.googleapis.com");
}

const buckets = new Map<string, number[]>();
function rateLimit(userId: string, limit = 30, windowMs = 60_000) {
  const now = Date.now();
  const hits = (buckets.get(userId) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) throw new HttpError(429, "rate_limited");
  hits.push(now);
  buckets.set(userId, hits);
}

/**
 * Sends a short WAV clip to Gemini and returns what was said. The expected word is
 * deliberately not sent, so the model can't "hear" the right answer.
 */
export async function transcribe(userId: string, wavBase64: string, lang: "en" | "he"): Promise<string> {
  if (!transcribeAvailable()) throw new HttpError(503, "ai_disabled");
  rateLimit(userId);
  const c = getAiConfig();
  const model = c.textModel.replace(/^models\//, "");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20_000);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      signal: ctrl.signal,
      headers: { "content-type": "application/json", "x-goog-api-key": c.apiKey! },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [
          { text: `Transcribe the speech in this short recording. The speaker says one ${lang === "he" ? "Hebrew" : "English"} word or short phrase. Reply with only the words you hear, in ${lang === "he" ? "Hebrew letters" : "English"}, no punctuation or explanation. If nothing is said, reply with an empty string.` },
          { inline_data: { mime_type: "audio/wav", data: wavBase64 } },
        ] }],
        generationConfig: { temperature: 0, maxOutputTokens: 40 },
      }),
    });
    if (!res.ok) throw new HttpError(502, `provider_error_${res.status}`);
    const body = await res.json();
    const text: string = body.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join(" ") ?? "";
    return text.replace(/["'.]/g, "").trim().slice(0, 120);
  } finally {
    clearTimeout(timer);
  }
}
