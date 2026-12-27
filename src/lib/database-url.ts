/** Same Neon database, whether reached through the pooler host or directly. */
function sameDatabase(a: string, b: string) {
  const key = (url: string) => { const u = new URL(url); return `${u.hostname.replace("-pooler.", ".")}:${u.port || "5432"}${u.pathname}`; };
  return key(a) === key(b);
}

/**
 * The one place that decides which database this process talks to.
 * Vercel preview deployments may only use PREVIEW_DATABASE_URL (the demo database); there is no
 * fallback to DATABASE_URL, so a preview can never read or change production data by mistake.
 */
export function databaseUrl(env: Record<string, string | undefined> = process.env): string {
  if (env.VERCEL_ENV === "preview") {
    const url = env.PREVIEW_DATABASE_URL;
    if (!url) throw new Error("PREVIEW_DATABASE_URL is not configured: preview deployments must use the demo database (docs/DEPLOYMENT.md)");
    if (env.DATABASE_URL && sameDatabase(url, env.DATABASE_URL)) throw new Error("PREVIEW_DATABASE_URL points at the same database as DATABASE_URL");
    return url;
  }
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  return env.DATABASE_URL;
}
