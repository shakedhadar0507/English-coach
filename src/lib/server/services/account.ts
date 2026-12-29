import "server-only";
import { withOwner, type Db } from "../db";
import { getAuth } from "../auth";

/** Emails a confirmation link. Throws when it can't be sent. */
export async function sendVerification(email: string, headers = new Headers()) {
  await getAuth().api.sendVerificationEmail({ body: { email }, headers });
}

/** AI spending of deleted accounts this month, so deleting an account can't reset the app-wide ceiling. Amounts only, nothing personal. */
export const DELETED_SPEND_KEY = `'ai_spend_deleted:' || to_char(now() at time zone 'utc', 'YYYY-MM')`;

/** Deletes the account and everything that belongs to it, in one transaction. Personal tables go with it by cascade. */
export async function removeAccount(db: Db, userId: string) {
  await db.query(
    `insert into private.app_settings as s (key, value)
       select ${DELETED_SPEND_KEY}, private.month_spend($1)::text where private.month_spend($1) > 0
     on conflict (key) do update set value = (s.value::numeric + excluded.value::numeric)::text`, [userId]);
  await db.query("delete from private.allowed_emails where email = (select lower(email) from auth_users where id = $1)", [userId]);
  await db.query("delete from auth_verifications where value = $1", [userId]);
  await db.query("delete from auth_users where id = $1", [userId]);
}

export const deleteAccount = (userId: string) => withOwner((db) => removeAccount(db, userId));

/** A preview still connected to the live database must not delete real accounts. */
export function previewOnLiveData(env: Record<string, string | undefined> = process.env) {
  return env.VERCEL_ENV === "preview" && !env.PREVIEW_DATABASE_URL;
}
