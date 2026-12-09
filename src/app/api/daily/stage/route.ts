import { z } from "zod";
import { route, uuid } from "@/lib/server/http";
import { completeStage, STAGES } from "@/lib/server/services/daily";

export const POST = route(z.object({ stage: z.enum(STAGES), wrong: z.array(uuid).max(20).default([]) }), (user, b) => completeStage(user.id, b.stage, b.wrong));
