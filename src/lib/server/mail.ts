import "server-only";
import nodemailer from "nodemailer";
import type { Locale } from "@/i18n";
import { withinLimit } from "./rate-limit";

/**
 * Outgoing email over SMTP. Configured with SMTP_USER and SMTP_PASSWORD (a Gmail address and an app password by
 * default); SMTP_HOST, SMTP_PORT and MAIL_FROM allow any other provider without code changes.
 * Without them the app works as before: no email is sent and the screens that need email are hidden.
 */
export function mailConfigured() {
  return !!process.env.SMTP_USER && !!process.env.SMTP_PASSWORD;
}

/** Below Gmail's 500 a day, so account emails never get the sending mailbox blocked. */
const DAILY_TOTAL = 400;

const globalForMail = globalThis as unknown as { __ecMail?: ReturnType<typeof createTransport> };

function createTransport() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const local = host === "localhost" || host === "127.0.0.1";
  return nodemailer.createTransport({
    host, port, secure: !local && port === 465, requireTLS: !local, ignoreTLS: local,
    // Google shows app passwords in groups of four; the spaces are not part of the password.
    auth: { user: process.env.SMTP_USER!, pass: process.env.SMTP_PASSWORD!.replace(/\s/g, "") },
    connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000,
  });
}

export type MailKind = "verify" | "reset";

const TEXT: Record<MailKind, Record<Locale, { subject: string; body: string; cta: string; note: string }>> = {
  verify: {
    he: { subject: "אימות כתובת המייל", body: "כדי לאמת את כתובת המייל שלך באפליקציה ללימוד אנגלית, לחץ על הכפתור.", cta: "אימות המייל", note: "הקישור תקף ליממה. אם לא נרשמת לאפליקציה, אפשר להתעלם מההודעה." },
    en: { subject: "Confirm your email", body: "Tap the button to confirm your email address for English Coach.", cta: "Confirm email", note: "The link works for 24 hours. If you didn't sign up, you can ignore this message." },
  },
  reset: {
    he: { subject: "איפוס סיסמה", body: "קיבלנו בקשה לאפס את הסיסמה שלך באפליקציה ללימוד אנגלית.", cta: "בחירת סיסמה חדשה", note: "הקישור תקף לשעה ולשימוש אחד. אם לא ביקשת לאפס סיסמה, אפשר להתעלם מההודעה והסיסמה לא תשתנה." },
    en: { subject: "Reset your password", body: "We received a request to reset your English Coach password.", cta: "Choose a new password", note: "The link works once, for one hour. If you didn't ask for this, ignore this message and your password stays the same." },
  },
};

/** The message never includes anything a visitor typed (such as a name), so it can't be used to send someone else's text. */
export function buildMail(kind: MailKind, locale: Locale, link: string) {
  const t = TEXT[kind][locale];
  const dir = locale === "he" ? "rtl" : "ltr";
  const href = link.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  return {
    subject: t.subject,
    text: `${t.body}\n\n${link}\n\n${t.note}\n`,
    html: `<!doctype html><html lang="${locale}" dir="${dir}"><body style="margin:0;padding:24px;background:#f5f3ff;font-family:Arial,sans-serif;color:#1e1b3a">
<div dir="${dir}" style="max-width:440px;margin:0 auto;background:#ffffff;border-radius:20px;padding:28px;text-align:start">
<h1 style="font-size:22px;margin:0 0 12px">${t.subject}</h1><p style="font-size:16px;line-height:1.6;margin:0 0 20px">${t.body}</p>
<p style="margin:0 0 20px"><a href="${href}" style="display:inline-block;background:#5b3df5;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:14px 24px;border-radius:14px">${t.cta}</a></p>
<p style="font-size:13px;line-height:1.6;color:#6b6880;margin:0">${t.note}</p></div></body></html>`,
  };
}

/** Sends one account email. Throws when it can't be sent. */
export async function sendMail(kind: MailKind, to: string, locale: Locale, link: string) {
  if (!mailConfigured()) throw new Error("mail_not_configured");
  if (!(await withinLimit(`mail-${kind}`, to.toLowerCase(), 5, 3600))) throw new Error("mail_recipient_limit");
  if (!(await withinLimit("mail-all", "all", DAILY_TOTAL, 86_400))) throw new Error("mail_daily_limit");
  const transport = (globalForMail.__ecMail ??= createTransport());
  await transport.sendMail({ from: { name: "English Coach", address: process.env.MAIL_FROM || process.env.SMTP_USER! }, to, ...buildMail(kind, locale, link) });
}
