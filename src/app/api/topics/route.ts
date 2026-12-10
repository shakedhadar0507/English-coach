import { z } from "zod";
import { route } from "@/lib/server/http";
import { setTopics } from "@/lib/server/services/daily";

export const POST = route(z.object({ topics: z.array(z.string().max(40)).min(1).max(20) }), async (user, b) => ({ topics: await setTopics(user.id, b.topics) }));
