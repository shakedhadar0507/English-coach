import { levenshtein, normalizeAnswer } from "./normalize";

/** Strips notes like "(כסף)" and the Hebrew hyphen marks so "לדווח ל־" matches "לדווח ל". */
function clean(s: string): string {
  return normalizeAnswer(s.replace(/\([^)]*\)/g, " ").replace(/[־-]/g, " "));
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
 * Spoken answer: the recognizer may add words ("the market") or mishear one letter,
 * so a transcript passes when it contains the target, or is one edit away for longer English words.
 */
export function gradeSpoken(alternatives: string[], accepted: string[], lang: "en" | "he"): boolean {
  const targets = accepted.flatMap((a) => (lang === "en" ? enForms(a) : [clean(a)])).filter(Boolean);
  for (const alt of alternatives) {
    const said = clean(alt);
    if (!said) continue;
    const padded = ` ${said} `;
    for (const t of targets) {
      if (said === t || padded.includes(` ${t} `)) return true;
      if (lang === "en" && t.length >= 5 && levenshtein(said.replace(/^(a|an|the|to) /, ""), t) <= 1) return true;
      if (lang === "he" && said.replace(/ /g, "") === t.replace(/ /g, "")) return true;
    }
  }
  return false;
}
