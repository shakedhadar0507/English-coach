import { after } from "next/server";
import { z } from "zod";
import { withOwner } from "@/lib/server/db";
import { createAuth } from "@/lib/server/auth";
import { checkFormToken } from "@/lib/server/form-token";
import { mailConfigured } from "@/lib/server/mail";
import { sendVerification } from "@/lib/server/services/account";
import { clientIp, withinLimit } from "@/lib/server/rate-limit";

/**
 * First-time sign-up, only for emails the owner has invited (private.allowed_emails).
 * Public sign-up stays off in the main auth handler; the database also rejects any other email.
 * Automated sign-ups are held back by a signed form stamp, a hidden field only bots fill in,
 * and limits shared by all server instances.
 */
const Body = z.object({ name: z.string().trim().min(1).max(60), email: z.string().trim().toLowerCase().email().max(200), password: z.string().min(10).max(128), invite: z.string().max(80).optional(),
  formToken: z.string().max(200).default(""), extra: z.string().max(500).default("") });

const rateLimited = () => Response.json({ error: "rate_limited" }, { status: 429 });

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && (() => { try { return new URL(origin).host !== host; } catch { return true; } })()) return Response.json({ error: "forbidden_origin" }, { status: 403 });
  if (!(await withinLimit("signup-ip", clientIp(req), 10, 600))) return rateLimited();
  let body: z.infer<typeof Body>;
  try { body = Body.parse(await req.json()); } catch { return Response.json({ error: "invalid_input" }, { status: 400 }); }
  const stamp = checkFormToken(body.formToken);
  if (stamp !== "ok") return Response.json({ error: `form_${stamp}` }, { status: 400 });
  // The hidden field was filled in: answer like any refused sign-up, without saying why.
  if (body.extra) return Response.json({ error: "not_invited" }, { status: 403 });
  if (!(await withinLimit("signup-form", body.formToken, 10, 12 * 3600))) return rateLimited();
  if (!(await withinLimit("signup-all", "all", 200, 3600))) return rateLimited();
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
  // The account works right away; a failed email only means they can ask for another one later.
  if (mailConfigured()) after(() => sendVerification(body.email).catch((e) => console.error("verification email failed", (e as Error).message)));
  return Response.json({ ok: true });
}
