import "server-only";
import { withUser } from "../db";
import { TOPICS, topicTag } from "../../../../content/topics/meta";
import type { TopicOption } from "@/components/topic-picker";

/** The 20 topics with how many words each holds in the database. */
export async function topicOptions(userId: string): Promise<TopicOption[]> {
  const counts = await withUser(userId, async (db) => {
    const { rows } = await db.query(
      "select t, count(*)::int as n from vocabulary v, unnest(v.tags) t where v.owner_id is null and t like 't:%' group by t");
    return new Map(rows.map((r) => [r.t as string, r.n as number]));
  });
  return TOPICS.map((t) => ({ ...t, count: counts.get(topicTag(t.slug)) ?? 0 }));
}

export interface TopicWordRow { id: string; lemma: string; he: string[]; picked: boolean; learned: boolean }

/** All words of one topic, with whether the learner chose it and whether it's already learned. */
export async function topicWords(userId: string, slug: string): Promise<TopicWordRow[]> {
  return withUser(userId, async (db) => {
    const { rows } = await db.query(
      `select v.id, v.lemma,
         (select m.translations_he from vocabulary_meanings m where m.vocabulary_id = v.id order by m.sense_order limit 1) as he,
         exists (select 1 from user_word_picks p where p.user_id = private.uid() and p.vocabulary_id = v.id) as picked,
         exists (select 1 from user_vocabulary uv where uv.user_id = private.uid() and uv.vocabulary_id = v.id) as learned
       from vocabulary v where v.owner_id is null and $1 = any(v.tags) order by lower(v.lemma)`, [topicTag(slug)]);
    return rows.map((r) => ({ id: r.id, lemma: r.lemma, he: r.he ?? [], picked: r.picked, learned: r.learned }));
  });
}

/** Replaces the learner's chosen words within one topic. An empty list means "any word from this topic". */
export async function setTopicPicks(userId: string, slug: string, ids: string[]) {
  return withUser(userId, async (db) => {
    const tag = topicTag(slug);
    await db.query(
      `delete from user_word_picks p using vocabulary v where p.user_id = private.uid() and v.id = p.vocabulary_id and $1 = any(v.tags)`, [tag]);
    if (ids.length) {
      await db.query(
        `insert into user_word_picks (user_id, vocabulary_id)
         select private.uid(), v.id from vocabulary v where v.id = any($1::uuid[]) and $2 = any(v.tags) and v.owner_id is null
         on conflict do nothing`, [ids, tag]);
    }
    const { rows: [r] } = await db.query(
      "select count(*)::int as n from user_word_picks p join vocabulary v on v.id = p.vocabulary_id where p.user_id = private.uid() and $1 = any(v.tags)", [tag]);
    return { picked: r.n as number };
  });
}

/** How many words the learner marked in each topic. */
export async function pickCounts(userId: string): Promise<Record<string, number>> {
  return withUser(userId, async (db) => {
    const { rows } = await db.query(
      `select substr(t, 3) as slug, count(*)::int as n from user_word_picks p join vocabulary v on v.id = p.vocabulary_id, unnest(v.tags) t
       where p.user_id = private.uid() and t like 't:%' group by t`);
    return Object.fromEntries(rows.map((r) => [r.slug as string, r.n as number]));
  });
}
