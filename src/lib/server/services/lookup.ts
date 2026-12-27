import "server-only";
import { withOwner } from "../db";
import { COMMON_WORDS } from "@/lib/learning/common-words";

export interface Lookup { term: string; lemma: string | null; he: string[]; source: "dictionary" | "glossary" | "machine" | "none"; vocabularyId: string | null }

/** Candidate base forms for a simple English word form (books → book, studied → study, running → run). */
export function baseForms(w: string): string[] {
  const out = new Set<string>([w]);
  const add = (s: string) => { if (s.length >= 2) out.add(s); };
  if (w.endsWith("ies")) add(w.slice(0, -3) + "y");
  if (w.endsWith("es")) add(w.slice(0, -2));
  if (w.endsWith("s") && !w.endsWith("ss")) add(w.slice(0, -1));
  if (w.endsWith("ied")) add(w.slice(0, -3) + "y");
  if (w.endsWith("ed")) { add(w.slice(0, -2)); add(w.slice(0, -1)); if (/(.)\1ed$/.test(w)) add(w.slice(0, -3)); }
  if (w.endsWith("ing")) { add(w.slice(0, -3)); add(w.slice(0, -3) + "e"); if (/(.)\1ing$/.test(w)) add(w.slice(0, -4)); }
  if (w.endsWith("er")) add(w.slice(0, -2));
  if (w.endsWith("est")) add(w.slice(0, -3));
  if (w.endsWith("ly")) add(w.slice(0, -2));
  if (w.endsWith("'s")) add(w.slice(0, -2));
  return [...out];
}

/** null text with reached=true means the service answered but had no usable translation (safe to cache). */
async function machineTranslate(term: string): Promise<{ text: string | null; reached: boolean }> {
  // MyMemory: free public translation memory, no key, no personal data (only the word itself is sent).
  try {
    const ctrl = AbortSignal.timeout(3500);
    const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(term)}&langpair=en|he`, { signal: ctrl });
    if (!r.ok) return { text: null, reached: false };
    const d = await r.json() as { responseData?: { translatedText?: string }; responseStatus?: number };
    const t = d.responseData?.translatedText?.trim();
    if (!t || d.responseStatus !== 200 || !/[֐-׿]/.test(t) || t.length > 80) return { text: null, reached: d.responseStatus === 200 };
    return { text: t, reached: true };
  } catch { return { text: null, reached: false }; }
}

export async function lookupWord(raw: string): Promise<Lookup> {
  const term = raw.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' -]/g, "").trim().slice(0, 60);
  if (!term) return { term: raw, lemma: null, he: [], source: "none", vocabularyId: null };
  const known = await withOwner(async (db): Promise<Lookup | null> => {
    const forms = term.includes(" ") ? [term] : baseForms(term);
    const { rows } = await db.query(
      `select v.id, v.lemma, m.translations_he from vocabulary v join vocabulary_meanings m on m.vocabulary_id = v.id
       where v.owner_id is null and lower(v.lemma) = any($1) order by array_position($1, lower(v.lemma)), m.sense_order limit 3`, [forms]);
    if (rows.length) {
      const he = [...new Set(rows.flatMap((r) => r.translations_he as string[]))].slice(0, 4);
      return { term, lemma: rows[0].lemma, he, source: "dictionary", vocabularyId: rows[0].id };
    }
    const common = forms.filter((f) => Object.hasOwn(COMMON_WORDS, f)).map((f) => [f, COMMON_WORDS[f]] as const)[0];
    if (common) return { term, lemma: common[0], he: common[1]!, source: "dictionary", vocabularyId: null };
    const { rows: g } = await db.query(
      `select x->>'term' as term, x->>'he' as he from listening_materials l, jsonb_array_elements(l.glossary) x
       where lower(x->>'term') = any($1) limit 1`, [forms]);
    if (g.length) return { term, lemma: g[0].term, he: [g[0].he], source: "glossary", vocabularyId: null };
    const { rows: c } = await db.query("select translation_he from private.word_lookup_cache where term = $1", [term]);
    if (c.length) return { term, lemma: null, he: c[0].translation_he ? [c[0].translation_he] : [], source: c[0].translation_he ? "machine" : "none", vocabularyId: null };
    return null;
  });
  if (known) return known;
  // Outside the transaction: a slow translation service must not hold a database connection.
  const { text: mt, reached } = await machineTranslate(term);
  // Never cache a network failure as "no translation": the next tap should try again.
  if (mt || reached) await withOwner((db) => db.query("insert into private.word_lookup_cache (term, translation_he, source) values ($1, $2, 'mymemory') on conflict (term) do nothing", [term, mt]));
  return { term, lemma: null, he: mt ? [mt] : [], source: mt ? "machine" : "none", vocabularyId: null };
}
