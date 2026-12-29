import "server-only";
import { createHash } from "node:crypto";
import { withOwner } from "../db";
import { READINGS } from "../../../../content/topics/readings";
import { splitSentences } from "@/lib/learning/words";

/**
 * English to Hebrew text translation with Microsoft Azure Translator (free tier F0: 2M characters a month, then it refuses).
 * Only learning text from the app is sent, never anything about the learner. Every result is stored, so a text is paid for once.
 */
const key = () => process.env.AZURE_TRANSLATOR_KEY?.trim();
export const translatorEnabled = () => Boolean(key());

async function callAzure(text: string): Promise<string | null> {
  const region = process.env.AZURE_TRANSLATOR_REGION?.trim();
  const base = process.env.AZURE_TRANSLATOR_ENDPOINT?.trim() || "https://api.cognitive.microsofttranslator.com";
  try {
    const r = await fetch(`${base.replace(/\/$/, "")}/translate?api-version=3.0&from=en&to=he`, {
      method: "POST", signal: AbortSignal.timeout(5000),
      headers: { "content-type": "application/json; charset=UTF-8", "Ocp-Apim-Subscription-Key": key()!, ...(region && region !== "global" ? { "Ocp-Apim-Subscription-Region": region } : {}) },
      body: JSON.stringify([{ Text: text }]),
    });
    if (!r.ok) { console.error("translator refused", r.status); return null; }
    const d = await r.json() as { translations?: { text?: string }[] }[];
    const he = d[0]?.translations?.[0]?.text?.trim();
    return he && /[א-ת]/.test(he) ? he : null;
  } catch (e) { console.error("translator unreachable", (e as Error).name); return null; }
}

/** Machine translation, from the stored results when there is one. null = not available now; failures are not stored. */
export async function translateText(text: string): Promise<string | null> {
  if (!translatorEnabled()) return null;
  const cacheKey = "sha256:" + createHash("sha256").update(text).digest("hex");
  const hit = await withOwner((db) => db.query("select translation_he from private.word_lookup_cache where term = $1", [cacheKey]));
  if (hit.rows[0]?.translation_he) return hit.rows[0].translation_he;
  // Outside the transaction: a slow service must not hold a database connection.
  const he = await callAzure(text);
  if (he) await withOwner((db) => db.query("insert into private.word_lookup_cache (term, translation_he, source) values ($1, $2, 'azure') on conflict (term) do nothing", [cacheKey, he]));
  return he;
}

/** Sentences of our own readings whose Hebrew was written with the reading. */
const written = new Map<string, string>();
for (const r of READINGS) {
  const en = splitSentences(r.text), he = splitSentences(r.text_he);
  if (en.length === he.length) en.forEach((s, i) => written.set(s, he[i]));
  written.set(r.title, r.title_he);
  for (const q of r.questions) written.set(q.q, q.q_he);
}

/** Hebrew for a whole sentence: written by us when we have it, machine translation otherwise. */
export async function translateSentence(sentence: string): Promise<{ he: string | null; machine: boolean }> {
  const own = written.get(sentence);
  if (own) return { he: own, machine: false };
  const { rows } = await withOwner((db) => db.query(
    `select e.translation_he from vocabulary_examples e join vocabulary v on v.id = e.vocabulary_id
     where v.owner_id is null and e.sentence_en = $1 and e.translation_he is not null limit 1`, [sentence]));
  if (rows[0]) return { he: rows[0].translation_he, machine: false };
  return { he: await translateText(sentence), machine: true };
}
