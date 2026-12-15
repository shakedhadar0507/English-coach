import type { VocabInput } from "../schema";
import { TOPICS, topicTag } from "./meta";
import { WORDS_1 } from "./words-1";
import { WORDS_2 } from "./words-2";
import { WORDS_3 } from "./words-3";
import { WORDS_4 } from "./words-4";
import { WORDS_5 } from "./words-5";
import { WORDS_6 } from "./words-6";
import { WORDS_7 } from "./words-7";
import { WORDS_8 } from "./words-8";
import { WORDS_9 } from "./words-9";
import { WORDS_10 } from "./words-10";

export { TOPICS, TOPIC_SLUGS, topicTag } from "./meta";

const POS = {
  n: "noun", v: "verb", adj: "adjective", adv: "adverb", ph: "phrase", pv: "phrasal verb", id: "idiom", col: "collocation",
} as const;

export interface TopicWord { topic: string; lemma: string; pos: VocabInput["pos"]; he: string[]; example: string }

// Each topic's list can be split across several files; the parts are joined in order.
const PARTS = [WORDS_1, WORDS_2, WORDS_3, WORDS_4, WORDS_5, WORDS_6, WORDS_7, WORDS_8, WORDS_9, WORDS_10];
const RAW: Record<string, string> = {};
for (const part of PARTS) for (const [slug, block] of Object.entries(part)) RAW[slug] = (RAW[slug] ?? "") + "\n" + block;

/** Parses the compact topic lists. Throws on a malformed line so a typo fails the build, not the app. */
export function parseTopicWords(): TopicWord[] {
  const out: TopicWord[] = [];
  for (const t of TOPICS) {
    const seen = new Set<string>();
    const block = RAW[t.slug];
    if (!block) throw new Error(`topic ${t.slug} has no word list`);
    for (const [i, line] of block.split("\n").map((l) => l.trim()).filter(Boolean).entries()) {
      const parts = line.split("|").map((p) => p.trim());
      const pos = POS[parts[1] as keyof typeof POS];
      if (parts.length !== 4 || !parts[0] || !pos || !parts[2] || parts[3].length < 3) throw new Error(`bad word line ${t.slug}:${i + 1}: ${line}`);
      if (seen.has(parts[0].toLowerCase())) continue; // listed twice in the same topic
      seen.add(parts[0].toLowerCase());
      out.push({ topic: t.slug, lemma: parts[0], pos, he: parts[2].split("/").map((h) => h.trim()).filter(Boolean), example: parts[3] });
    }
  }
  return out;
}

/**
 * Merges the topic words into an existing vocabulary list: a word that already
 * exists (same lemma) gets the topic tag and any new Hebrew
 * renderings; others become new entries.
 */
export function mergeTopicVocabulary(base: VocabInput[]): VocabInput[] {
  const list: (VocabInput & { tags: string[] })[] = base.map((v) => ({ ...v, tags: [...(v.tags ?? [])], meanings: v.meanings.map((m) => ({ ...m, he: [...m.he] })) }));
  const key = (lemma: string, pos: string) => `${lemma.toLowerCase()}|${pos}`;
  const index = new Map(list.map((v) => [key(v.lemma, v.pos), v]));
  const byLemma = new Map(list.map((v) => [v.lemma.toLowerCase(), v]));
  for (const w of parseTopicWords()) {
    const tag = topicTag(w.topic);
    // Same lemma with a different part of speech counts as the same word, so units keep resolving one entry per lemma.
    const existing = index.get(key(w.lemma, w.pos)) ?? byLemma.get(w.lemma.toLowerCase());
    if (existing) {
      if (!existing.tags.includes(tag)) existing.tags.push(tag);
      // The topic's own renderings go first: the daily practice shows the first one.
      const m = existing.meanings[0];
      m.he = [...w.he, ...m.he.filter((h) => !w.he.includes(h))];
      continue;
    }
    const entry = {
      lemma: w.lemma, pos: w.pos, level: "B1" as const, tags: ["topic", tag],
      meanings: [{ en: w.example, he: [...w.he] }],
      examples: [{ en: w.example }],
    };
    list.push(entry);
    index.set(key(w.lemma, w.pos), entry);
    if (!byLemma.has(w.lemma.toLowerCase())) byLemma.set(w.lemma.toLowerCase(), entry);
  }
  return list;
}
