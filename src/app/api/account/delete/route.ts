import { headers } from "next/headers";
import { z } from "zod";
import { APIError } from "better-auth/api";
import { getAuth } from "@/lib/server/auth";
import { HttpError, route } from "@/lib/server/http";
import { deleteAccount, previewOnLiveData } from "@/lib/server/services/account";

/** Permanently deletes the signed-in person's account, after they enter their password again. */
export const POST = route(z.object({ password: z.string().min(1).max(128) }), async (user, { password }) => {
  if (previewOnLiveData()) throw new HttpError(409, "preview_live_data");
  const h = await headers();
  try {
    await getAuth().api.verifyPassword({ body: { password }, headers: h });
  } catch (e) {
    if (e instanceof APIError && e.status === "BAD_REQUEST") throw new HttpError(403, "wrong_password");
    throw e;
  }
  await deleteAccount(user.id);
  // The session went with the account; this clears the cookies on this device.
  await getAuth().api.signOut({ headers: h }).catch(() => {});
  return { ok: true };
}, { limit: { name: "account-delete", max: 5, windowSeconds: 900 } });
