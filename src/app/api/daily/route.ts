import { z } from "zod";
import { route } from "@/lib/server/http";
import { getDaily } from "@/lib/server/services/daily";

export const dynamic = "force-dynamic";
export const GET = route(z.object({}), (user) => getDaily(user.id));
