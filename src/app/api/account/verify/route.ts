import { z } from "zod";
import { HttpError, route } from "@/lib/server/http";
import { mailConfigured } from "@/lib/server/mail";
import { sendVerification } from "@/lib/server/services/account";

/** Sends the signed-in person a new confirmation email. */
export const POST = route(z.object({}), async (user, _body, req) => {
  if (user.emailVerified) return { ok: true };
  if (!mailConfigured()) throw new HttpError(503, "mail_unavailable");
  try {
    await sendVerification(user.email, req.headers);
  } catch (e) {
    console.error("verification email failed", (e as Error).message);
    throw new HttpError(502, "mail_failed");
  }
  return { ok: true };
}, { limit: { name: "verify-mail", max: 3, windowSeconds: 900 } });
