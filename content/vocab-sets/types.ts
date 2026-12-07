import type { Level } from "../schema";

export interface VocabSet { slug: string; level: Level; title_en: string; title_he: string; lines: string }

export interface Word { lemma: string; pos: string; he: string[]; def: string; ex: string; exHe: string; level: Level; set: string }

const POS: Record<string, string> = {
  n: "noun", v: "verb", adj: "adjective", adv: "adverb", ph: "phrase", pv: "phrasal verb", id: "idiom",
  prep: "preposition", conj: "conjunction", col: "collocation", pron: "pronoun",
};

export function parseSet(s: VocabSet): Word[] {
  return s.lines.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const [lemma, pos, he, def, ex, exHe] = l.split("|").map((x) => x.trim());
    if (!lemma || !POS[pos] || !he || !def || !ex || !exHe) throw new Error(`Bad vocab line in ${s.slug}: ${l}`);
    return { lemma, pos: POS[pos], he: he.split("/").map((x) => x.trim()).filter(Boolean), def, ex, exHe, level: s.level, set: s.slug };
  });
}
