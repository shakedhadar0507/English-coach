import "server-only";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { after } from "next/server";
import { getPool, withOwner } from "./db";
import { mailConfigured, sendMail } from "./mail";
import { withinLimit } from "./rate-limit";

/** Public origin: APP_URL, else the Vercel production domain (set automatically on Vercel). */
export function appUrl() {
  if (process.env.APP_URL) return process.env.APP_URL;
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return host ? `https://${host}` : undefined;
}

/** Where links in emails point: a preview links back to itself, everything else to the public address. Never taken from the request. */
function linkBase() {
  if (process.env.VERCEL_ENV === "preview") return `https://${process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL}`;
  return appUrl() ?? "http://localhost:3000";
}

async function localeOf(userId: string) {
  const { rows } = await withOwner((db) => db.query<{ locale: "he" | "en" }>("select locale from user_preferences where user_id = $1", [userId]));
  return rows[0]?.locale ?? "he";
}

/** Finishes work after the response is sent, so response times don't reveal whether an email has an account. */
function inBackground(work: Promise<unknown>) {
  const safe = work.catch((e) => console.error("background auth work failed", (e as Error).message));
  try { after(() => safe); } catch { /* command-line scripts have no request to outlive */ }
}

/**
 * Authentication: email + password, public sign-up disabled.
 * Accounts are created only by invitation (/api/signup) or with `npm run owner:create`, and the
 * database additionally rejects any email not in private.allowed_emails.
 * Confirming the email is requested but not required to sign in, so nobody is locked out.
 */
export function createAuth(opts: { allowSignUp?: boolean } = {}) {
  return betterAuth({
    appName: "English Coach",
    baseURL: appUrl(),
    // Preview deployments (a test version before release) are served from their own addresses: allow signing in there too.
    trustedOrigins: process.env.VERCEL_ENV === "preview"
      ? [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].filter(Boolean).map((h) => `https://${h}`)
      : [],
    secret: process.env.AUTH_SECRET,
    database: getPool(),
    emailAndPassword: { enabled: true, disableSignUp: !opts.allowSignUp, minPasswordLength: 10, autoSignIn: false,
      resetPasswordTokenExpiresIn: 60 * 60, revokeSessionsOnPasswordReset: true,
      ...(mailConfigured() ? { sendResetPassword: async ({ user, token }: { user: { id: string; email: string }; token: string }) =>
        sendMail("reset", user.email, await localeOf(user.id), `${linkBase()}/reset-password?token=${encodeURIComponent(token)}`) } : {}),
      // Using the emailed link proves the address belongs to them; any other reset link still out there stops working.
      onPasswordReset: async ({ user }) => {
        await withOwner(async (db) => {
          await db.query(`update auth_users set "emailVerified" = true where id = $1`, [user.id]);
          await db.query("delete from auth_verifications where value = $1 and identifier like 'reset-password:%'", [user.id]);
        });
      },
    },
    emailVerification: {
      expiresIn: 60 * 60 * 24,
      sendVerificationEmail: async ({ user, token }) =>
        sendMail("verify", user.email, await localeOf(user.id), `${linkBase()}/api/auth/verify-email?token=${encodeURIComponent(token)}&callbackURL=${encodeURIComponent("/email-confirmed")}`),
    },
    // Confirmation emails are sent only by our own routes (/api/signup, /api/account/verify).
    disabledPaths: ["/send-verification-email"],
    user: { modelName: "auth_users" },
    session: {
      modelName: "auth_sessions",
      expiresIn: 60 * 60 * 24 * 30,     // 30 days
      updateAge: 60 * 60 * 24,          // refresh daily
      // No cookie cache: a password reset or account deletion must end every session at once.
    },
    account: { modelName: "auth_accounts" },
    verification: { modelName: "auth_verifications" },
    rateLimit: { enabled: process.env.NODE_ENV === "production", storage: "database", modelName: "auth_rate_limits", window: 60, max: 30,
      customRules: { "/sign-in/email": { window: 60, max: 5 } } },
    hooks: {
      // The rule above counts per address. This one counts per account, against guessing one password from many addresses.
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/sign-in/email") return;
        const email = String((ctx.body as { email?: unknown } | undefined)?.email ?? "").trim().toLowerCase();
        if (email && !(await withinLimit("signin-account", email, 20, 900))) throw new APIError("TOO_MANY_REQUESTS", { message: "rate_limited" });
      }),
    },
    advanced: { database: { generateId: "uuid" }, useSecureCookies: process.env.NODE_ENV === "production", backgroundTasks: { handler: inBackground } },
    telemetry: { enabled: false },
    plugins: [nextCookies()],
  });
}

const globalForAuth = globalThis as unknown as { __ecAuth?: ReturnType<typeof createAuth> };
export function getAuth() {
  if (!globalForAuth.__ecAuth) globalForAuth.__ecAuth = createAuth();
  return globalForAuth.__ecAuth;
}
