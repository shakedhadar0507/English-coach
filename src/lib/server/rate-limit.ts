import "server-only";
import { createHash } from "node:crypto";
import { withOwner } from "./db";
import { HttpError } from "./http-error";

/**
 * Rate limits shared by all server instances (serverless functions do not share memory).
 * Rows live in auth_rate_limits next to Better Auth's own counters, under an "app:" prefix.
 * "lastRequest" holds the END of the window here, so Better Auth's cleanup of old rows never
 * removes a counter that is still in force.
 */
export async function withinLimit(name: string, id: string, max: number, windowSeconds: number): Promise<boolean> {
  // Hashed, so emails and IP addresses are not stored in readable form.
  const key = `app:${name}:${createHash("sha256").update(`${process.env.AUTH_SECRET ?? ""}|${id}`).digest("hex").slice(0, 32)}`;
  const now = Date.now();
  const { rows } = await withOwner((db) => db.query(
    `insert into auth_rate_limits as r (key, count, "lastRequest") values ($1, 1, $3)
     on conflict (key) do update set
       count = case when r."lastRequest" <= $2 then 1 else least(r.count + 1, 1000000) end,
       "lastRequest" = case when r."lastRequest" <= $2 then excluded."lastRequest" else r."lastRequest" end
     returning count`, [key, now, now + windowSeconds * 1000]));
  return rows[0].count <= max;
}

export async function enforceLimit(name: string, id: string, max: number, windowSeconds: number) {
  if (!(await withinLimit(name, id, max, windowSeconds))) throw new HttpError(429, "rate_limited");
}

/** Client address as set by the hosting proxy (Vercel overwrites this header, so visitors can't choose it). */
export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}
