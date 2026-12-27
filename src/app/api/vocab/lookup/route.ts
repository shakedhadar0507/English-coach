import { z } from "zod";
import { route } from "@/lib/server/http";
import { lookupWord } from "@/lib/server/services/lookup";

const Query = z.object({ q: z.string().min(1).max(60) });

export const GET = route(Query, async (_user, q) => {
  const r = await lookupWord(q.q);
  return Response.json(r, { headers: { "cache-control": "private, max-age=86400" } });
}, { limit: { name: "lookup", max: 60, windowSeconds: 60 } });
