import "server-only";
import { withOwner } from "../db";
import { COMMON_WORDS } from "@/lib/learning/common-words";
import { phraseAt, wordSpans } from "@/lib/learning/words";
import { translateSentence, translateText } from "./translator";

export interface Lookup {
  from: number; to: number; term: string;
  lemma: string | null; he: string[]; source: "dictionary" | "machine" | "none";
  sentence_he: string | null; sentence_machine: boolean;
}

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

/** Dictionary forms of a phrase: as written, then with its first or last word in base form (interest rates → interest rate). */
function phraseForms(term: string): string[] {
  const words = term.split(" ");
  if (words.length === 1) return baseForms(term);
  const last = words.length - 1;
  return [...new Set([term,
    ...baseForms(words[last]).map((w) => [...words.slice(0, last), w].join(" ")),
    ...baseForms(words[0]).map((w) => [w, ...words.slice(1)].join(" "))])];
}

const normalize = (s: string) => s.toLowerCase().replace(/’/g, "'").replace(/[^a-z0-9' -]/g, " ").replace(/\s+/g, " ").trim();

/** Longest known expression around a tapped word, up to 5 words ("run out of", "interest rate"). */
async function knownExpression(sentence: string, at: number): Promise<{ from: number; to: number }> {
  const count = wordSpans(sentence).length;
  const spans: { from: number; to: number; forms: string[] }[] = [];
  for (let len = 5; len >= 2; len--) for (let from = Math.max(0, at - len + 1); from <= at && from + len <= count; from++) {
    // Words on both sides of a comma or a full stop are not one expression.
    const raw = phraseAt(sentence, from, from + len - 1);
    if (!/[,.;:!?]\s/.test(raw)) spans.push({ from, to: from + len - 1, forms: phraseForms(normalize(raw)) });
  }
  if (!spans.length) return { from: at, to: at };
  const { rows } = await withOwner((db) => db.query("select lower(lemma) as lemma from vocabulary where owner_id is null and lower(lemma) = any($1)", [spans.flatMap((s) => s.forms)]));
  const known = new Set(rows.map((r) => r.lemma as string));
  const hit = spans.find((s) => s.forms.some((f) => known.has(f)));
  return hit ? { from: hit.from, to: hit.to } : { from: at, to: at };
}

async function lookupTerm(raw: string): Promise<Pick<Lookup, "lemma" | "he" | "source">> {
  const term = normalize(raw);
  const none = { lemma: null, he: [], source: "none" as const };
  if (!term) return none;
  const known = await withOwner(async (db) => {
    const forms = phraseForms(term);
    const { rows } = await db.query(
      `select v.lemma, m.translations_he from vocabulary v join vocabulary_meanings m on m.vocabulary_id = v.id
       where v.owner_id is null and lower(v.lemma) = any($1) order by array_position($1, lower(v.lemma)), m.sense_order limit 3`, [forms]);
    if (rows.length) {
      // The first match only: a weaker base form can be a different word.
      const same = rows.filter((r) => r.lemma.toLowerCase() === rows[0].lemma.toLowerCase());
      return { lemma: rows[0].lemma as string, he: [...new Set(same.flatMap((r) => r.translations_he as string[]))].slice(0, 4), source: "dictionary" as const };
    }
    const common = forms.find((f) => Object.hasOwn(COMMON_WORDS, f));
    if (common) return { lemma: common, he: COMMON_WORDS[common]!, source: "dictionary" as const };
    return null;
  });
  if (known) return known;
  const he = await translateText(raw);
  return he ? { lemma: null, he: [he], source: "machine" } : none;
}

/**
 * Meaning of words `from`..`to` of a sentence, with the Hebrew of the whole sentence.
 * With `expand`, a single tapped word grows to the known expression it belongs to.
 */
export async function lookupInSentence(sentence: string, from: number, to: number, expand: boolean): Promise<Lookup | null> {
  if (!phraseAt(sentence, from, to)) return null;
  const range = expand && from === to ? await knownExpression(sentence, from) : { from, to };
  const term = phraseAt(sentence, range.from, range.to);
  const whole = range.from === 0 && range.to === wordSpans(sentence).length - 1;
  const [word, full] = await Promise.all([
    whole && range.to > 0 ? { lemma: null, he: [], source: "none" as const } : lookupTerm(term),
    wordSpans(sentence).length > 1 ? translateSentence(sentence) : { he: null, machine: false },
  ]);
  return { ...range, term, ...word, sentence_he: full.he, sentence_machine: full.machine };
}
