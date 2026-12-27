import "server-only";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { getPool } from "./db";
import { withinLimit } from "./rate-limit";

/**
 * Authentication: email + password, public sign-up disabled.
 * Accounts are created only with `npm run owner:create` (and the database
 * additionally rejects any email not in private.allowed_emails).
 */
/** Public origin: APP_URL, else the Vercel production domain (set automatically on Vercel). */
export function appUrl() {
  if (process.env.APP_URL) return process.env.APP_URL;
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return host ? `https://${host}` : undefined;
}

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
    emailAndPassword: { enabled: true, disableSignUp: !opts.allowSignUp, minPasswordLength: 10, autoSignIn: false },
    user: { modelName: "auth_users" },
    session: {
      modelName: "auth_sessions",
      expiresIn: 60 * 60 * 24 * 30,     // 30 days
      updateAge: 60 * 60 * 24,          // refresh daily
      cookieCache: { enabled: true, maxAge: 5 * 60 },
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
    advanced: { database: { generateId: "uuid" }, useSecureCookies: process.env.NODE_ENV === "production" },
    telemetry: { enabled: false },
    plugins: [nextCookies()],
  });
}

const globalForAuth = globalThis as unknown as { __ecAuth?: ReturnType<typeof createAuth> };
export function getAuth() {
  if (!globalForAuth.__ecAuth) globalForAuth.__ecAuth = createAuth();
  return globalForAuth.__ecAuth;
}
