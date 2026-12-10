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
