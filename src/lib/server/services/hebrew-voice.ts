import "server-only";
import { withOwner } from "../db";
import { getAiConfig } from "@/lib/ai/config";
import { transcribeAvailable } from "@/lib/ai/transcribe";
import { validVoweled } from "@/lib/learning/niqqud";

/**
 * Device voices read unvocalized Hebrew by guessing, and often guess wrong
 * (e.g. חסכן read as "chaskan"). Words with vowel marks are read correctly, so
 * today's words are vocalized once through the free Gemini key and cached.
 * Without a key, or if the call fails, the plain word is used as before.
 */
async function askGemini(terms: string[]): Promise<Record<string, string>> {
  const c = getAiConfig();
  const model = c.textModel.replace(/^models\//, "");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8_000);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      signal: ctrl.signal,
      headers: { "content-type": "application/json", "x-goog-api-key": c.apiKey! },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text:
          "Add full Hebrew vowel marks (niqqud) to each item, as a native speaker would say it in modern Israeli Hebrew. " +
          "Do not change, add or remove any letter or space. Reply with a JSON object mapping each original item to its vocalized form.\n" +
          JSON.stringify(terms) }] }],
        generationConfig: { temperature: 0, responseMimeType: "application/json", maxOutputTokens: 1024 },
      }),
    });
    if (!res.ok) return {};
    const body = await res.json();
    const text: string = body.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
    const parsed = JSON.parse(text.replace(/^```(json)?|```$/g, "").trim());
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  } finally {
    clearTimeout(timer);
  }
}

/** Returns a map from each Hebrew term to the form the device should speak. */
export async function speakableHebrew(terms: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const wanted = [...new Set(terms.map((t) => t.trim()).filter((t) => t && t.length <= 80))];
  if (!wanted.length) return out;
  try {
    const { rows } = await withOwner((db) => db.query("select term, voweled from private.he_speak_cache where term = any($1)", [wanted]));
    for (const r of rows) out.set(r.term, r.voweled);
    const missing = wanted.filter((t) => !out.has(t));
    if (!missing.length || !transcribeAvailable()) return out;
    // No database connection is held while waiting for the network.
    const got = await askGemini(missing);
    await withOwner(async (db) => {
      for (const t of missing) {
        const v = got[t];
        if (!validVoweled(t, v)) continue;
        out.set(t, v);
        await db.query("insert into private.he_speak_cache (term, voweled) values ($1, $2) on conflict (term) do nothing", [t, v]);
      }
    });
  } catch (e) {
    console.error("[hebrew-voice]", (e as Error).message);
  }
  return out;
}
