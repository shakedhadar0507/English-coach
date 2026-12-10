import { levenshtein, normalizeAnswer } from "./normalize";

/**
 * Strips notes like "(כסף)", Hebrew hyphen marks, invisible direction marks that
 * dictation adds (RLM/LRM), and any remaining non-letter characters.
 */
function clean(s: string): string {
  const base = s.replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "").replace(/\([^)]*\)/g, " ").replace(/[־-]/g, " ");
  return normalizeAnswer(base).replace(/[^\p{L}\p{N}\s']/gu, " ").replace(/\s+/g, " ").trim();
}

/**
 * Hebrew "sounds alike" key: letters that sound the same in modern Hebrew are folded
 * (א/ע, ח/כ, כ/ק, ט/ת, ב/ו, ס/ש), final forms become regular, and a trailing ה/א is dropped.
 * Speech recognizers often pick the "wrong" spelling of a word that was said correctly.
 */
function heKey(s: string): string {
  const FINAL: Record<string, string> = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
  const SAME: Record<string, string> = { "ע": "א", "ח": "כ", "ק": "כ", "ט": "ת", "ו": "ב", "ש": "ס" };
  return s.replace(/ /g, "").split("").map((c) => FINAL[c] ?? c).map((c) => SAME[c] ?? c).join("").replace(/[הא]$/, "").replace(/י/g, "");
}

/** Rough English sound key: lower-case letters, collapsed doubles, common spelling-to-sound swaps. */
function enKey(s: string): string {
  return s.replace(/[^a-z]/g, "")
    .replace(/ph/g, "f").replace(/ck/g, "k").replace(/c(?=[eiy])/g, "s").replace(/c/g, "k").replace(/q/g, "k").replace(/z/g, "s")
    .replace(/(.)\1+/g, "$1").replace(/(?!^)[aeiouy]/g, "");
}

/** Accepted forms of an English answer: the word itself, without a leading "to", without articles. */
function enForms(s: string): string[] {
  const c = clean(s);
  return [...new Set([c, c.replace(/^to /, ""), c.replace(/^(a|an|the) /, "")])];
}

/** Exact written answer (case, spacing, punctuation and niqqud ignored), against any accepted rendering. */
export function gradeTyped(input: string, accepted: string[], lang: "en" | "he"): boolean {
  const got = lang === "en" ? enForms(input) : [clean(input)];
  const ok = new Set(accepted.flatMap((a) => (lang === "en" ? enForms(a) : [clean(a)])));
  return got.some((g) => g.length > 0 && ok.has(g));
}

/**
 * Spoken answer, graded on intelligibility like the leading apps: the recognizer's
 * best guesses (n-best) are compared with every accepted answer, allowing extra words
 * ("the market"), a misheard letter, and spellings that sound the same.
 */
export function gradeSpoken(alternatives: string[], accepted: string[], lang: "en" | "he"): boolean {
  const targets = accepted.flatMap((a) => (lang === "en" ? enForms(a) : [clean(a)])).filter(Boolean);
  for (const alt of alternatives) {
    const said = clean(alt);
    if (!said) continue;
    const words = said.split(" ");
    // Every run of consecutive words the learner said, so "I think it's bubble" still finds "bubble".
    const spans = new Set<string>([said]);
    for (let i = 0; i < words.length; i++) for (let j = i + 1; j <= Math.min(words.length, i + 4); j++) spans.add(words.slice(i, j).join(" "));
    for (const t of targets) {
      for (const sp of spans) {
        if (sp === t) return true;
        if (lang === "en") {
          const a = sp.replace(/^(a|an|the|to) /, "");
          if (t.length >= 4 && levenshtein(a, t) <= (t.length >= 8 ? 2 : 1)) return true;
          if (t.length >= 3 && enKey(a) === enKey(t)) return true;
        } else {
          const a = heKey(sp), b = heKey(t);
          if (a === b) return true;
          if (b.length >= 3 && levenshtein(a, b) <= 1) return true;
        }
      }
    }
  }
  return false;
}
