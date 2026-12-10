import { z } from "zod";
import { HttpError, route, uuid } from "@/lib/server/http";
import { setTopicPicks } from "@/lib/server/services/topics";
import { TOPIC_SLUGS } from "../../../../../content/topics/meta";

export const POST = route(z.object({ slug: z.string().max(40), words: z.array(uuid).max(400) }), async (user, b) => {
  if (!TOPIC_SLUGS.includes(b.slug)) throw new HttpError(404, "unknown_topic");
  return setTopicPicks(user.id, b.slug, b.words);
});
