import "server-only";
import { withUser, type Db } from "../db";
import { HttpError } from "../http";
import { userToday } from "./plan";
import { TOPIC_SLUGS, topicTag } from "../../../../content/topics/meta";
import { speakableHebrew } from "./hebrew-voice";

export const STAGES = ["choice", "listen", "write", "speak"] as const;
export type Stage = (typeof STAGES)[number];
export const WORDS_PER_DAY = 5;
/** At most as many topics as daily words, so every chosen topic can appear in a day. */
export const MAX_TOPICS = 5;

export interface DailyWord {
  id: string; lemma: string; pos: string; he: string[]; example: string | null; topic: string | null;
  /** Other English words that share one of this word's Hebrew renderings: also correct when typing English. */
  alsoEn: string[];
  /** Three wrong options for each direction, from the same topics where possible. */
  wrongEn: string[]; wrongHe: string[];
  /** What each wrong option means, to explain a mistake: English option -> Hebrew, Hebrew option -> English. */
  gloss?: Record<string, string>;
  /** he[0] with vowel marks when available, for the device voice. */
  heSpeak?: string;
}

export interface DailyState {
  day: string; topics: string[]; stages: Stage[];
  /** Steps passed over today: they count for the streak and can still be done. */
  skipped: Stage[]; completed: boolean; bonusReadings: string[];
  words: DailyWord[];
}

export async function getTopics(userId: string): Promise<string[]> {
  return withUser(userId, async (db) => {
    const { rows } = await db.query("select topics from user_preferences where user_id = private.uid()");
    return (rows[0]?.topics as string[] | undefined) ?? [];
  });
}

export async function setTopics(userId: string, topics: string[]) {
  const clean = [...new Set(topics)].filter((t) => TOPIC_SLUGS.includes(t));
  if (!clean.length) throw new HttpError(400, "pick_at_least_one_topic");
  if (clean.length > MAX_TOPICS) throw new HttpError(400, "too_many_topics");
  await withUser(userId, (db) => db.query("update user_preferences set topics = $1 where user_id = private.uid()", [clean]));
  return clean;
}

const firstTopic = (tags: string[], topics: string[]) => topics.find((t) => tags.includes(topicTag(t))) ?? tags.find((t) => t.startsWith("t:"))?.slice(2) ?? null;

/**
 * Picks today's new words: words from the chosen topics the learner hasn't met, spread across topics, stable for the day.
 * In a topic where the learner chose words, only those are used until they run out; then the rest of the topic.
 */
async function pickWords(db: Db, topics: string[], day: string): Promise<string[]> {
  const tags = topics.map(topicTag);
  const { rows } = await db.query(
    `select v.id, v.tags, exists (select 1 from user_word_picks p where p.user_id = private.uid() and p.vocabulary_id = v.id) as picked
     from vocabulary v
     where v.owner_id is null and v.tags && $1::text[]
       and not exists (select 1 from user_vocabulary uv where uv.user_id = private.uid() and uv.vocabulary_id = v.id)
       and not exists (select 1 from daily_practice d where d.user_id = private.uid() and v.id = any(d.words))
     order by md5(v.id::text || $2) limit 2000`, [tags, day]);
  // Round-robin across topics so five words come from several topics, not one.
  const byTopic = new Map<string, string[]>();
  const pickedIn = new Map<string, string[]>();
  for (const r of rows) {
    const t = firstTopic(r.tags, topics) ?? "other";
    byTopic.set(t, [...(byTopic.get(t) ?? []), r.id]);
    if (r.picked) for (const tp of topics) if (r.tags.includes(topicTag(tp))) pickedIn.set(tp, [...(pickedIn.get(tp) ?? []), r.id]);
  }
  for (const [t, ids] of pickedIn) byTopic.set(t, ids);
  const order = topics.filter((t) => byTopic.has(t)).sort((a, b) => (md5ish(a + day) - md5ish(b + day)));
  const picked: string[] = [];
  for (let round = 0; picked.length < WORDS_PER_DAY && round < WORDS_PER_DAY; round++) {
    for (const t of order) {
      const id = byTopic.get(t)?.[round];
      if (id && picked.length < WORDS_PER_DAY && !picked.includes(id)) picked.push(id);
    }
  }
  // Few chosen words left: top up from the rest of the chosen topics.
  for (const r of rows) if (picked.length < WORDS_PER_DAY && !picked.includes(r.id)) picked.push(r.id);
  return picked;
}

function md5ish(s: string) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; }

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

async function loadWords(db: Db, ids: string[], topics: string[]): Promise<DailyWord[]> {
  if (!ids.length) return [];
  const { rows } = await db.query(
    `select v.id, v.lemma, v.part_of_speech as pos, v.tags,
       (select m.translations_he from vocabulary_meanings m where m.vocabulary_id = v.id order by m.sense_order limit 1) as he,
       (select e.sentence_en from vocabulary_examples e where e.vocabulary_id = v.id limit 1) as example
     from vocabulary v where v.id = any($1)`, [ids]);
  const tags = (topics.length ? topics : TOPIC_SLUGS).map(topicTag);
  const { rows: pool } = await db.query(
    `select v.lemma, v.part_of_speech as pos, v.tags,
       (select m.translations_he from vocabulary_meanings m where m.vocabulary_id = v.id order by m.sense_order limit 1) as he
     from vocabulary v where v.owner_id is null and v.tags && $1::text[] and not (v.id = any($2))
     order by random() limit 300`, [tags, ids]);
  const byId = new Map(rows.map((r) => [r.id as string, r]));
  return ids.map((id) => byId.get(id)).filter(Boolean).map((r) => {
    const he: string[] = r.he ?? [];
    const lemma = (r.lemma as string).toLowerCase();
    const heSet = new Set(he);
    const usable = pool.filter((p) => p.he?.length && (p.lemma as string).toLowerCase() !== lemma && !(p.he as string[]).some((h) => heSet.has(h)));
    // Prefer distractors of the same part of speech and topic, so the right answer can't be guessed from its form.
    const topic = firstTopic(r.tags, topics);
    const score = (p: { pos: string; tags: string[] }) => (p.pos === r.pos ? 2 : 0) + (topic && p.tags.includes(topicTag(topic)) ? 1 : 0);
    const ranked = shuffle(usable).sort((a, b) => score(b) - score(a));
    const wrongEn: string[] = [], wrongHe: string[] = [];
    const gloss: Record<string, string> = {};
    for (const p of ranked) {
      if (wrongEn.length < 3 && !wrongEn.includes(p.lemma)) { wrongEn.push(p.lemma); gloss[p.lemma] = p.he[0]; }
      if (wrongHe.length < 3 && !wrongHe.includes(p.he[0]) && !heSet.has(p.he[0])) { wrongHe.push(p.he[0]); gloss[p.he[0]] = p.lemma; }
      if (wrongEn.length === 3 && wrongHe.length === 3) break;
    }
    const alsoEn = pool.filter((p) => (p.lemma as string).toLowerCase() !== lemma && (p.he as string[] | null)?.includes(he[0])).map((p) => p.lemma as string);
    return { id: r.id, lemma: r.lemma, pos: r.pos, he, example: r.example, topic, alsoEn, wrongEn, wrongHe, gloss };
  });
}

/** Today's practice; creates it (and picks the words) on first open. Returns words: [] when no topics are chosen yet. */
export async function getDaily(userId: string): Promise<DailyState> {
  const state = await loadDaily(userId);
  // Outside the transaction: may call the network once for new words.
  const voice = await speakableHebrew(state.words.map((w) => w.he[0]).filter(Boolean));
  for (const w of state.words) { const v = voice.get(w.he[0]); if (v) w.heSpeak = v; }
  return state;
}

async function loadDaily(userId: string): Promise<DailyState> {
  return withUser(userId, async (db) => {
    const { today } = await userToday(db);
    const { rows: [pref] } = await db.query("select topics from user_preferences where user_id = private.uid()");
    const topics: string[] = pref?.topics ?? [];
    let { rows: [row] } = await db.query("select * from daily_practice where user_id = private.uid() and day = $1", [today]);
    // A row can exist without words when a bonus reading was done before the practice was opened.
    if (!row || !row.words.length) {
      const empty = { day: today, topics, stages: [] as Stage[], skipped: [] as Stage[], completed: false, bonusReadings: (row?.bonus_readings as string[]) ?? [], words: [] };
      if (!topics.length) return empty;
      const ids = await pickWords(db, topics, today);
      if (!ids.length) return empty;
      ({ rows: [row] } = await db.query(
        `insert into daily_practice (user_id, day, words) values (private.uid(), $1, $2)
         on conflict (user_id, day) do update set words = case when cardinality(daily_practice.words) = 0 then excluded.words else daily_practice.words end
         returning *`, [today, ids]));
    }
    return {
      day: today, topics, ...splitStages(row.stages), completed: !!row.completed_at, bonusReadings: row.bonus_readings,
      words: await loadWords(db, row.words, topics),
    };
  });
}

/** A skipped step is stored in the same list with a "skip:" prefix, until it is really done. */
const SKIP = "skip:";
function splitStages(stored: string[]) {
  return { stages: STAGES.filter((s) => stored.includes(s)), skipped: STAGES.filter((s) => !stored.includes(s) && stored.includes(SKIP + s)) };
}

/**
 * Records a finished or skipped stage. After the first stage the words join the learner's
 * spaced-repetition deck; words answered wrong are flagged and due right away.
 * When all four stages are done or skipped the day counts for the streak.
 */
export async function completeStage(userId: string, stage: Stage, wrongIds: string[], skip = false) {
  return withUser(userId, async (db) => {
    const { today } = await userToday(db);
    const { rows: [row] } = await db.query("select * from daily_practice where user_id = private.uid() and day = $1 for update", [today]);
    if (!row) throw new HttpError(404, "no_practice_today");
    const wrong = wrongIds.filter((id) => (row.words as string[]).includes(id));
    const stored = [...new Set([...(row.stages as string[]), skip ? SKIP + stage : stage])];
    const { stages, skipped } = splitStages(stored);
    const done = stages.length + skipped.length === STAGES.length;
    await db.query(
      `update daily_practice set stages = $2, mistakes = (select array(select distinct unnest(mistakes || $3::uuid[]))),
         completed_at = case when $4 and completed_at is null then now() else completed_at end
       where user_id = private.uid() and day = $1`, [today, [...stages, ...skipped.map((s) => SKIP + s)], wrong, done]);
    for (const id of row.words as string[]) {
      await db.query("insert into user_vocabulary (user_id, vocabulary_id, status) values (private.uid(), $1, 'learning') on conflict do nothing", [id]);
    }
    if (wrong.length) await db.query("update user_vocabulary set difficult = true, due = now() where user_id = private.uid() and vocabulary_id = any($1)", [wrong]);
    return { stages, skipped, completed: done };
  });
}

export async function completeReading(userId: string, slug: string) {
  return withUser(userId, async (db) => {
    const { today } = await userToday(db);
    await db.query(
      `insert into daily_practice (user_id, day, words, bonus_readings) values (private.uid(), $1, '{}', array[$2])
       on conflict (user_id, day) do update set bonus_readings = (select array(select distinct unnest(daily_practice.bonus_readings || array[$2])))`, [today, slug]);
  });
}

/** Every short reading the learner has ever finished, not only today's. */
export async function completedReadings(userId: string): Promise<string[]> {
  return withUser(userId, async (db) => {
    const { rows } = await db.query("select distinct unnest(bonus_readings) as slug from daily_practice where user_id = private.uid()");
    return rows.map((r) => r.slug as string);
  });
}

/** Days with a completed daily practice, in local dates. */
export async function completedDays(db: Db): Promise<string[]> {
  const { rows } = await db.query("select day::text from daily_practice where user_id = private.uid() and completed_at is not null order by day");
  return rows.map((r) => r.day as string);
}
