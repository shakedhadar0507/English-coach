import { z } from "zod";
import { route } from "@/lib/server/http";
import { lookupInSentence } from "@/lib/server/services/lookup";

const Query = z.object({
  s: z.string().trim().min(1).max(600),
  from: z.coerce.number().int().min(0).max(200), to: z.coerce.number().int().min(0).max(200),
  expand: z.enum(["0", "1"]).default("0"),
}).refine((q) => q.from <= q.to);

export const GET = route(Query, async (_user, q) => {
  const r = await lookupInSentence(q.s, q.from, q.to, q.expand === "1");
  if (!r) return Response.json({ error: "invalid" }, { status: 400 });
  // An answer with something missing (service down or not connected yet) must not stick in the browser.
  const complete = r.source !== "none" && r.sentence_he !== null;
  return Response.json(r, { headers: { "cache-control": complete ? "private, max-age=86400" : "no-store" } });
}, { limit: { name: "lookup", max: 60, windowSeconds: 60 } });
