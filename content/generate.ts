/**
 * Generated practice built from the hand-written word lists, grammar topics and
 * listening clips. Everything here is deterministic (seeded), and every item
 * still goes through content/validate.ts before seeding.
 */
import type { CourseInput, Exercise, GrammarInput, ListeningInput, VocabInput, Level } from "./schema";
import { parseSet, type VocabSet, type Word } from "./vocab-sets/types";
import { normalizeAnswer } from "../src/lib/learning/normalize";

const ids = ["a", "b", "c", "d", "e", "f"];
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

function hash(s: string) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function rng(seed: string) { let h = hash(seed) || 1; return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; }; }
function pick<T>(arr: T[], n: number, seed: string, exclude: (x: T) => boolean = () => false): T[] {
  const r = rng(seed); const pool = arr.filter((x) => !exclude(x)); const out: T[] = [];
  while (pool.length && out.length < n) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  return out;
}

/** Global de-duplication of prompts across the whole bundle (the validator rejects duplicates). */
const used = new Set<string>();
function unique(ex: Exercise): Exercise | null {
  const key = normalizeAnswer(JSON.stringify(ex.prompt)) + "|" + ex.type + ("listening" in ex ? `|${ex.listening}` : "") + ("segment" in ex ? `|${ex.segment}` : "");
  if (used.has(key)) return null;
  used.add(key);
  return ex;
}
export function registerExisting(exs: { type: string; prompt: unknown }[]) {
  for (const ex of exs) used.add(normalizeAnswer(JSON.stringify(ex.prompt)) + "|" + ex.type + ("listening" in ex ? `|${ex.listening}` : "") + ("segment" in ex ? `|${ex.segment}` : ""));
}

// ---------------------------------------------------------------- word exercises
export interface WordLike { lemma: string; pos: string; he: string[]; def?: string; ex: string; exHe?: string }

export function toWordLike(v: VocabInput): WordLike {
  return { lemma: v.lemma, pos: v.pos, he: v.meanings[0].he, def: v.meanings[0].en, ex: v.examples[0].en, exHe: v.examples[0].he };
}

const vid = (w: WordLike, kind: string) => `v-${slugify(w.lemma)}-${kind}`;

export function card(w: WordLike): Exercise {
  return {
    type: "word_card", skill: "vocabulary", vocab: w.lemma, id: vid(w, "card"),
    explanation_he: `${w.he.join(", ")}`, explanation_en: w.def || w.lemma,
    prompt: { word: w.lemma, pos: w.pos, he: w.he, ...(w.def ? { definition_en: w.def } : {}), example_en: w.ex, ...(w.exHe ? { example_he: w.exHe } : {}) },
    answer: {},
  } as Exercise;
}

export function matchPairs(ws: WordLike[], seed: string): Exercise | null {
  const list = ws.slice(0, 6);
  if (list.length < 3) return null;
  const heTexts = list.map((w) => w.he[0]);
  if (new Set(heTexts.map(normalizeAnswer)).size !== heTexts.length) return null;
  return unique({
    type: "match_pairs", skill: "vocabulary", id: `m-${seed}`,
    explanation_he: list.map((w) => `${w.lemma} = ${w.he[0]}`).join(" · "), explanation_en: list.map((w) => w.lemma).join(", "),
    prompt: { left: list.map((w, i) => ({ id: `l${i + 1}`, text: w.lemma })), right: list.map((w, i) => ({ id: `r${i + 1}`, text: w.he[0] })) },
    answer: { pairs: list.map((_, i) => [`l${i + 1}`, `r${i + 1}`] as [string, string]) },
  } as Exercise);
}

function mcEnHe(w: WordLike, pool: WordLike[]): Exercise | null {
  const others = pick(pool, 3, w.lemma + "enhe", (x) => x.lemma === w.lemma || normalizeAnswer(x.he[0]) === normalizeAnswer(w.he[0]) || w.he.includes(x.he[0]));
  if (others.length < 2) return null;
  return unique({
    type: "multiple_choice", skill: "vocabulary", vocab: w.lemma, id: vid(w, "enhe"),
    explanation_he: `${w.lemma} פירושו ${w.he.join(" או ")}.`, explanation_en: w.def || w.lemma,
    prompt: { question: `What does "${w.lemma}" mean?`, question_he: "מה הפירוש בעברית?", options: [w.he[0], ...others.map((o) => o.he[0])].map((text, i) => ({ id: ids[i], text })) },
    answer: { correct: ["a"] },
  } as Exercise);
}

function mcHeEn(w: WordLike, pool: WordLike[]): Exercise | null {
  const others = pick(pool, 3, w.lemma + "heen", (x) => x.lemma === w.lemma || x.he.some((h) => w.he.includes(h)));
  if (others.length < 2) return null;
  return unique({
    type: "multiple_choice", skill: "vocabulary", vocab: w.lemma, id: vid(w, "heen"),
    explanation_he: `${w.he[0]} באנגלית זה ${w.lemma}.`, explanation_en: w.def || w.lemma,
    prompt: { question: w.he[0], instruction_he: "בחר את המילה באנגלית", options: [w.lemma, ...others.map((o) => o.lemma)].map((text, i) => ({ id: ids[i], text })) },
    answer: { correct: ["a"] },
  } as Exercise);
}

function listenPick(w: WordLike, pool: WordLike[]): Exercise | null {
  const others = pick(pool, 3, w.lemma + "listen", (x) => x.lemma === w.lemma);
  if (others.length < 2) return null;
  return unique({
    type: "multiple_choice", skill: "listening", vocab: w.lemma, id: vid(w, "listen"),
    explanation_he: `שמעת ${w.lemma}, כלומר ${w.he[0]}.`, explanation_en: `You heard "${w.lemma}".`,
    prompt: { question: "", audio: w.lemma, options: [w.lemma, ...others.map((o) => o.lemma)].map((text, i) => ({ id: ids[i], text })) },
    answer: { correct: ["a"] },
  } as Exercise);
}

function fillFromExample(w: WordLike, pool: WordLike[]): Exercise | null {
  const re = new RegExp(`\\b${w.lemma.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  const m = w.ex.match(re);
  if (!m) return null;
  const text = w.ex.replace(re, "___");
  const bankOthers = pick(pool, 3, w.lemma + "bank", (x) => x.lemma === w.lemma || re.test(x.lemma) || x.lemma.split(" ").length > 3);
  const bank = [m[0], ...bankOthers.map((o) => (/^[A-Z]/.test(m[0]) ? o.lemma[0].toUpperCase() + o.lemma.slice(1) : o.lemma))];
  const order = pick(bank, bank.length, w.lemma + "order");
  return unique({
    type: "fill_blank", skill: "vocabulary", vocab: w.lemma, id: vid(w, "fill"),
    explanation_he: w.exHe ? `${w.exHe}` : `${w.lemma} פירושו ${w.he[0]}.`, explanation_en: w.def || w.lemma,
    prompt: { text, hint: w.he[0], word_bank: order },
    answer: { blanks: [[m[0]]] },
  } as Exercise);
}

function typeWord(w: WordLike, pool: WordLike[]): Exercise | null {
  if (pool.some((x) => x.lemma !== w.lemma && x.he.includes(w.he[0]))) return null;
  return unique({
    type: "translate_he_en", skill: "vocabulary", vocab: w.lemma, id: vid(w, "type"),
    explanation_he: `${w.he[0]} באנגלית זה ${w.lemma}.`, explanation_en: w.def || w.lemma,
    prompt: { source: w.he[0] },
    answer: { accepted: [w.lemma] },
  } as Exercise);
}

function trueFalse(w: WordLike, pool: WordLike[], truthy: boolean): Exercise | null {
  const other = pick(pool, 1, w.lemma + "tf", (x) => x.lemma === w.lemma || x.he.some((h) => w.he.includes(h)))[0];
  if (!truthy && !other) return null;
  const shown = truthy ? w.he[0] : other.he[0];
  return unique({
    type: "multiple_choice", skill: "vocabulary", vocab: w.lemma, id: vid(w, "tf"),
    explanation_he: truthy ? `נכון. ${w.lemma} פירושו ${w.he[0]}.` : `לא נכון. ${w.lemma} פירושו ${w.he[0]}, ולא ${shown}.`, explanation_en: w.def || w.lemma,
    prompt: { question: `"${w.lemma}" = ${shown}`, instruction_he: "האם התרגום נכון?", options: [{ id: "a", text: "נכון" }, { id: "b", text: "לא נכון" }] },
    answer: { correct: [truthy ? "a" : "b"] },
  } as Exercise);
}

function readAloud(text: string, he: string | undefined, id: string, vocab?: string): Exercise | null {
  return unique({
    type: "repeat_aloud", skill: "speaking", id, ...(vocab ? { vocab } : {}),
    explanation_he: "דבר בקצב רגיל ובבירור. אפשר להקשיב קודם לדוגמה.", explanation_en: "Speak clearly at a natural pace. You can listen to the model first.",
    prompt: { text, ...(he ? { he } : {}) },
    answer: { accepted: [text] },
  } as Exercise);
}

function translateToHebrew(w: WordLike): Exercise | null {
  if (!w.exHe) return null;
  return unique({
    type: "translate_en_he", skill: "reading", vocab: w.lemma, id: vid(w, "tohe"),
    explanation_he: `תרגום אפשרי: ${w.exHe}`, explanation_en: w.ex,
    prompt: { source: w.ex },
    answer: { accepted: [w.exHe] },
  } as Exercise);
}

/** A complete vocabulary lesson for a group of words, Duolingo-style: teach in small chunks, then practice and review. */
export function wordLesson(words: WordLike[], pool: WordLike[], seed: string): Exercise[] {
  const out: (Exercise | null)[] = [];
  const chunks: WordLike[][] = [];
  for (let i = 0; i < words.length; i += 3) chunks.push(words.slice(i, i + 3));
  chunks.forEach((c, ci) => {
    out.push(...c.map(card));
    out.push(matchPairs(c, `${seed}-c${ci}`));
    c.forEach((w, k) => {
      const kind = (k + ci) % 3;
      out.push(kind === 0 ? mcEnHe(w, pool) : kind === 1 ? listenPick(w, pool) : mcHeEn(w, pool));
    });
  });
  words.forEach((w) => out.push(fillFromExample(w, words.length >= 4 ? words : pool)));
  out.push(matchPairs(words.length >= 6 ? words : pool.slice(0, 6), `${seed}-all`));
  const typed = words.map((w) => typeWord(w, pool)).filter(Boolean).slice(0, 2);
  out.push(...typed);
  out.push(trueFalse(words[words.length - 1], pool, false));
  out.push(trueFalse(words[0], pool, true));
  const ra = words.find((w) => w.ex.split(" ").length <= 9) ?? words[0];
  out.push(readAloud(ra.ex, ra.exHe, vid(ra, "say"), ra.lemma));
  out.push(translateToHebrew(words[1] ?? words[0]));
  return out.filter((x): x is Exercise => !!x);
}

export function minutesFor(exs: Exercise[]) {
  const n = exs.reduce((s, e) => s + (e.type === "word_card" ? 0.25 : e.type === "free_writing" ? 6 : e.type === "speaking_prompt" ? 2 : 0.5), 0);
  return Math.max(3, Math.min(30, Math.round(n)));
}

// ---------------------------------------------------------------- word-list courses
export function vocabEntriesFromSets(sets: VocabSet[]): VocabInput[] {
  return sets.flatMap((s) => parseSet(s).map((w: Word) => ({
    lemma: w.lemma, pos: w.pos as VocabInput["pos"], level: w.level, tags: [s.slug],
    meanings: [{ en: w.def, he: w.he }], examples: [{ en: w.ex, he: w.exHe }],
  })));
}

const LEVEL_HE: Record<string, string> = { A1: "מתחילים", A2: "בסיסי", B1: "בינוני", B2: "בינוני־גבוה", C1: "מתקדם", C2: "שליטה מלאה" };

export function vocabCourse(level: Level, sets: VocabSet[]): CourseInput {
  const allWords = sets.flatMap(parseSet);
  return {
    slug: `vocabulary-${level.toLowerCase()}`, category: "vocabulary-essentials", level,
    title_en: `Essential words ${level}`, title_he: `אוצר מילים חיוני: ${LEVEL_HE[level]}`,
    description_en: "Themed word sets with pictures-free teaching cards, matching, listening, spelling and speaking.",
    description_he: "נושאים של מילים חדשות: כרטיסיות לימוד, התאמה, האזנה, כתיבה והקראה בקול.",
    goals: ["everyday", "general_fluency"],
    modules: [{
      slug: `vocabulary-${level.toLowerCase()}-sets`, title_en: `Word sets ${level}`, title_he: `נושאי מילים ברמה ${level}`,
      units: sets.map((s) => {
        const words = parseSet(s);
        const half = Math.ceil(words.length / 2);
        const l1 = wordLesson(words.slice(0, half), words, `${s.slug}-1`);
        const l2 = wordLesson(words.slice(half), words, `${s.slug}-2`);
        return {
          slug: `${s.slug}-words`, level, title_en: s.title_en, title_he: s.title_he,
          objectives: [{ en: `Learn ${words.length} words about: ${s.title_en.toLowerCase()}`, he: `ללמוד ${words.length} מילים בנושא: ${s.title_he}` }],
          vocabulary: words.map((w) => w.lemma),
          lessons: [
            { slug: `${s.slug}-l1`, kind: "vocabulary" as const, title_en: `${s.title_en} 1`, title_he: `${s.title_he}: חלק א`, minutes: minutesFor(l1),
              intro_he: "נלמד את המילים בקבוצות קטנות: קודם כרטיס לכל מילה, ואז תרגול מגוון. אפשר להקיש על כל מילה באנגלית כדי לשמוע אותה ולראות תרגום.",
              intro_en: "Learn the words in small groups: a card for each word, then varied practice.", exercises: l1 },
            { slug: `${s.slug}-l2`, kind: "vocabulary" as const, title_en: `${s.title_en} 2`, title_he: `${s.title_he}: חלק ב`, minutes: minutesFor(l2),
              intro_he: "המשך הנושא: מילים חדשות ותרגול שחוזר גם על המילים מהחלק הקודם.",
              intro_en: "More words, with practice that also reviews part one.", exercises: l2 },
          ],
        };
      }),
    }],
  };
}

// ---------------------------------------------------------------- longer existing lessons
export function augmentCourse(course: CourseInput, vocab: Map<string, VocabInput>, grammar: Map<string, GrammarInput>, listening: Map<string, ListeningInput>): CourseInput {
  for (const m of course.modules) {
    for (const u of m.units) {
      const unitWords = (u.vocabulary ?? []).map((w) => vocab.get(w.toLowerCase())).filter((v): v is VocabInput => !!v).map(toWordLike);
      const levelPool = [...vocab.values()].filter((v) => v.level === u.level).map(toWordLike);
      const pool = unitWords.length >= 6 ? unitWords : [...unitWords, ...levelPool.filter((w) => !unitWords.some((x) => x.lemma === w.lemma))];
      let vocabTaught = false;
      for (const l of u.lessons) {
        // Keep the original exercises' slugs stable (they are numbered by authoring position).
        l.exercises = l.exercises.map((e, i) => (e.id ? e : ({ ...e, id: String(i + 1) } as Exercise)));
        const extra: (Exercise | null)[] = [];
        const pre: (Exercise | null)[] = [];
        const practice = () => l.exercises.filter((e) => e.type !== "word_card").length + extra.filter(Boolean).length + pre.filter((e) => e && e.type !== "word_card").length;

        if (l.kind === "vocabulary" && unitWords.length && !vocabTaught) {
          vocabTaught = true;
          pre.push(...unitWords.slice(0, 6).map((w) => ({ ...card(w), id: `${vid(w, "card")}-${slugify(l.slug)}` } as Exercise)));
          pre.push(matchPairs(unitWords.slice(0, 3), `${l.slug}-m1`));
          if (unitWords.length >= 6) pre.push(matchPairs(unitWords.slice(3, 6), `${l.slug}-m2`));
          unitWords.forEach((w, i) => extra.push(i % 2 ? listenPick(w, pool) : mcHeEn(w, pool)));
          unitWords.forEach((w) => { if (practice() < 16) extra.push(fillFromExample(w, pool)); });
        }

        const topics = [...new Set(l.exercises.map((e) => e.grammar).filter(Boolean) as string[])];
        if (l.kind === "grammar" || topics.length) {
          for (const slug of topics) {
            const g = grammar.get(slug);
            if (!g) continue;
            (g.mistakes ?? []).forEach((mk, i) => extra.push(unique({
              type: "correct_sentence", skill: "grammar", grammar: slug, id: `g-${slug}-fix-${i + 1}`,
              explanation_he: mk.he, explanation_en: `Correct: ${mk.right}`, prompt: { sentence: mk.wrong }, answer: { accepted: [mk.right] },
            } as Exercise)));
            g.examples.forEach((ex, i) => {
              const words = ex.en.replace(/[.?!]$/, "").split(" ");
              if (words.length < 4 || new Set(words).size !== words.length) return;
              const scrambled = pick(words, words.length, ex.en);
              if (scrambled.join(" ") === words.join(" ")) scrambled.reverse();
              extra.push(unique({
                type: "reorder", skill: "grammar", grammar: slug, id: `g-${slug}-order-${i + 1}`,
                explanation_he: `${ex.he}${ex.note ? ` (${ex.note})` : ""}`, explanation_en: ex.en, prompt: { tokens: scrambled }, answer: { accepted: [ex.en] },
              } as Exercise));
            });
          }
        }

        if (l.kind === "listening") {
          const clips = [...new Set(l.exercises.map((e) => ("listening" in e ? e.listening : null)).filter(Boolean) as string[])];
          for (const c of clips) {
            const mat = listening.get(c);
            if (!mat) continue;
            mat.segments.forEach((s, i) => {
              if (practice() >= 11) return;
              const words = s.text.split(" ").length;
              if (words < 4 || words > 16) return;
              extra.push(unique({ type: "dictation", listening: c, segment: i, skill: "listening", id: `d-${c}-${i}`,
                explanation_he: "הקשב שוב למשפט ושים לב לכל מילה, כולל מילים קטנות.", explanation_en: "Listen again and notice every word, including small ones.",
                prompt: {}, answer: { accepted: [s.text] } } as Exercise));
            });
            const short = mat.segments.find((s) => s.text.split(" ").length >= 5 && s.text.split(" ").length <= 12);
            if (short) extra.push(readAloud(short.text, undefined, `say-${c}`));
            const gl = (mat.glossary ?? []).filter((g) => g.term && g.he);
            if (gl.length >= 3) extra.push(matchPairs(gl.slice(0, 6).map((g) => ({ lemma: g.term, pos: "phrase", he: [g.he], ex: g.term })), `${l.slug}-gl`));
          }
        }

        if (l.kind === "speaking") {
          const samples = l.exercises.flatMap((e) => (e.type === "speaking_prompt" ? [e.answer.sample] : []));
          const sentences = samples.flatMap((s) => s.match(/[^.!?]+[.!?]/g) ?? []).map((s) => s.trim()).filter((s) => s.split(" ").length >= 4 && s.split(" ").length <= 14);
          sentences.slice(0, 4).forEach((s, i) => pre.push(readAloud(s, undefined, `say-${slugify(l.slug)}-${i + 1}`)));
        }

        if (practice() < 10 && pool.length >= 3) {
          // Top up short lessons with vocabulary practice from the unit.
          extra.push(matchPairs(pick(pool, Math.min(5, pool.length), l.slug + "top"), `${l.slug}-top`));
          for (const w of pick(pool, 6, l.slug + "topw")) { if (practice() >= 10) break; extra.push(mcEnHe(w, pool) ?? trueFalse(w, pool, practice() % 2 === 0)); }
        }

        const ex = [...pre.filter(Boolean), ...l.exercises, ...extra.filter(Boolean)] as Exercise[];
        l.exercises = ex;
        l.minutes = Math.max(l.minutes ?? 0, minutesFor(ex));
      }
    }
  }
  return course;
}
