import { z } from "zod";
import { withOwner } from "@/lib/server/db";
import { createAuth } from "@/lib/server/auth";

/**
 * First-time sign-up, only for emails the owner has invited (private.allowed_emails).
 * Public sign-up stays off in the main auth handler; the database also rejects any other email.
 */
const Body = z.object({ name: z.string().trim().min(1).max(60), email: z.string().trim().toLowerCase().email().max(200), password: z.string().min(10).max(200), invite: z.string().max(80).optional() });

const hits = new Map<string, number[]>();
function limited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now); hits.set(key, recent);
  return recent.length > 10;
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && (() => { try { return new URL(origin).host !== host; } catch { return true; } })()) return Response.json({ error: "forbidden_origin" }, { status: 403 });
  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local")) return Response.json({ error: "rate_limited" }, { status: 429 });
  let body: z.infer<typeof Body>;
  try { body = Body.parse(await req.json()); } catch { return Response.json({ error: "invalid_input" }, { status: 400 }); }
  const state = await withOwner(async (db) => {
    const exists = (await db.query("select 1 from auth_users where lower(email) = $1", [body.email])).rowCount;
    if (exists) return { ok: false, usedInvite: false };
    if ((await db.query("select 1 from private.allowed_emails where lower(email) = $1", [body.email])).rowCount) return { ok: true, usedInvite: false };
    if (!body.invite) return { ok: false, usedInvite: false };
    // A valid invite link lets this one email in, and is used up.
    const { rowCount } = await db.query(
      "update private.invite_tokens set uses_left = uses_left - 1 where token = $1 and uses_left > 0 and expires_at > now()", [body.invite]);
    if (!rowCount) return { ok: false, usedInvite: false };
    await db.query("insert into private.allowed_emails (email) values ($1) on conflict do nothing", [body.email]);
    return { ok: true, usedInvite: true };
  });
  // Same answer for "not invited" and "already has an account", so the form can't be used to probe emails.
  if (!state.ok) return Response.json({ error: "not_invited" }, { status: 403 });
  try {
    await createAuth({ allowSignUp: true }).api.signUpEmail({ body: { email: body.email, password: body.password, name: body.name } });
  } catch (e) {
    console.error("signup failed", (e as Error).message);
    if (state.usedInvite && body.invite) {
      // Give the invite back so a typo in the password rules doesn't burn it.
      await withOwner((db) => db.query("update private.invite_tokens set uses_left = uses_left + 1 where token = $1", [body.invite])).catch(() => {});
    }
    return Response.json({ error: "signup_failed" }, { status: 400 });
  }
  return Response.json({ ok: true });
}
