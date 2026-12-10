import { z } from "zod";
import { route } from "@/lib/server/http";
import { completeReading } from "@/lib/server/services/daily";
import { READINGS } from "../../../../../content/topics/readings";

export const POST = route(z.object({ slug: z.string().refine((s) => READINGS.some((r) => r.slug === s)) }), async (user, b) => { await completeReading(user.id, b.slug); return { ok: true }; });
