import "server-only";
import * as webpushNs from "web-push";
import { withOwner, withUser } from "./db";
import { isPushEndpoint } from "./push-hosts";

// web-push is CommonJS; depending on the bundler the API is on the namespace or on .default.
const webpush = ((webpushNs as unknown as { default?: typeof webpushNs }).default ?? webpushNs) as typeof webpushNs;

interface Vapid { publicKey: string; privateKey: string; subject: string }
let cached: Vapid | null = null;

function appUrl() {
  const u = process.env.APP_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
  return u.startsWith("https://") ? u : "https://english-coach.app";
}

/**
 * VAPID keys come from the environment when set; otherwise they are generated
 * once and kept in private.app_settings (owner-only), so push works with no
 * manual setup. The subject is the app's public URL (no personal data).
 */
export async function getVapid(): Promise<Vapid | null> {
  if (cached) return cached;
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    cached = { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY, subject: process.env.VAPID_SUBJECT || appUrl() };
    return cached;
  }
  try {
    cached = await withOwner(async (db) => {
      const read = async () => {
        const { rows } = await db.query("select key, value from private.app_settings where key in ('vapid_public', 'vapid_private')");
        const m = new Map(rows.map((r) => [r.key as string, r.value as string]));
        return m.get("vapid_public") && m.get("vapid_private") ? { publicKey: m.get("vapid_public")!, privateKey: m.get("vapid_private")! } : null;
      };
      let k = await read();
      if (!k) {
        const g = webpush.generateVAPIDKeys();
        await db.query("insert into private.app_settings (key, value) values ('vapid_public', $1), ('vapid_private', $2) on conflict (key) do nothing", [g.publicKey, g.privateKey]);
        k = await read();
      }
      return k ? { ...k, subject: appUrl() } : null;
    });
  } catch (e) { console.error("[push] VAPID setup failed:", (e as Error).message); cached = null; }
  return cached;
}

export async function pushConfigured() { return !!(await getVapid()); }
export async function vapidPublicKey() { return (await getVapid())?.publicKey ?? null; }

let ready = false;
async function init() {
  if (ready) return true;
  const v = await getVapid();
  if (!v) return false;
  webpush.setVapidDetails(v.subject, v.publicKey, v.privateKey);
  ready = true;
  return true;
}

const MAX_DEVICES = 10;

export async function saveSubscription(userId: string, s: { endpoint: string; keys: { p256dh: string; auth: string } }, ua: string | null) {
  await withUser(userId, (db) => db.query(
    `insert into push_subscriptions (user_id, endpoint, p256dh, auth, user_agent) values (private.uid(), $1, $2, $3, $4)
     on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, user_agent = excluded.user_agent`,
    [s.endpoint, s.keys.p256dh, s.keys.auth, ua?.slice(0, 200) ?? null]));
  // A re-installed home-screen app gets a new subscription; the old one on the same device can stay "accepted" by
  // Apple and swallow the reminders, so keep only the newest per device.
  if (ua) await withUser(userId, (db) => db.query(
    "delete from push_subscriptions where user_id = private.uid() and user_agent = $1 and endpoint <> $2", [ua.slice(0, 200), s.endpoint]));
  await withUser(userId, (db) => db.query(
    `delete from push_subscriptions where user_id = private.uid() and endpoint <> $1 and id not in
       (select id from push_subscriptions where user_id = private.uid() order by created_at desc limit $2)`, [s.endpoint, MAX_DEVICES]));
}

export async function removeSubscription(userId: string, endpoint: string) {
  await withUser(userId, (db) => db.query("delete from push_subscriptions where endpoint = $1", [endpoint]));
}

/** Sends to every device of a user; drops subscriptions the push service reports as gone. Runs as owner (used by cron). */
export async function sendToUser(userId: string, payload: { title: string; body: string; url?: string }) {
  if (!(await init())) return { sent: 0, configured: false };
  const subs = await withOwner(async (db) => (await db.query("select id, endpoint, p256dh, auth from push_subscriptions where user_id = $1", [userId])).rows);
  let sent = 0;
  for (const s of subs) {
    if (!isPushEndpoint(s.endpoint)) continue;
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 4 * 3600, urgency: "high" });
      sent++;
    } catch (e: unknown) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await withOwner((db) => db.query("delete from push_subscriptions where id = $1", [s.id]));
    }
  }
  return { sent, configured: true };
}

const REMINDER = {
  he: { title: "התרגול היומי מחכה לך", body: "חמש מילים חדשות, כמה דקות, והרצף שלך נשמר. אם לא תסיים היום, הרצף יתאפס." },
  en: { title: "You haven't practiced today", body: "Five minutes of English before bed keeps your streak alive. Today's lesson is waiting." },
};

/** Daily reminder: once per local day, only if today's daily practice isn't finished (the streak depends on it). */
export async function runReminders(now = new Date()) {
  if (!(await init())) return { configured: false, checked: 0, sent: 0 };
  const due = await withOwner(async (db) => (await db.query(
    `select p.user_id, p.locale, (now() at time zone p.timezone)::date::text as local_day
     from user_preferences p
     where p.reminder_enabled
       and exists (select 1 from push_subscriptions s where s.user_id = p.user_id)
       and not exists (select 1 from daily_practice d where d.user_id = p.user_id and d.day = (now() at time zone p.timezone)::date and d.completed_at is not null)`)).rows);
  let sent = 0;
  for (const u of due) {
    const key = `reminder:${u.local_day}`;
    const msg = REMINDER[u.locale as "he" | "en"] ?? REMINDER.he;
    const claimed = await withOwner(async (db) => (await db.query(
      `insert into notifications (user_id, kind, title, body, scheduled_for, dedupe_key) values ($1, 'daily_reminder', $2, $3, $4, $5)
       on conflict (user_id, dedupe_key) do nothing returning id`, [u.user_id, msg.title, msg.body, now, key])).rows[0]);
    if (!claimed) continue;
    const r = await sendToUser(u.user_id, { ...msg, url: "/" });
    await withOwner((db) => db.query("update notifications set status = $2, sent_at = now() where id = $1", [claimed.id, r.sent ? "sent" : "failed"]));
    sent += r.sent ? 1 : 0;
  }
  return { configured: true, checked: due.length, sent };
}
