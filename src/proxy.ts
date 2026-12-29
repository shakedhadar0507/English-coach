import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { contentSecurityPolicy } from "@/lib/server/csp";

/**
 * Optimistic redirect for signed-out visitors. Real authorization happens on
 * the server for every page and API route (requireUser / requireApiUser).
 */
const PUBLIC = [/^\/login/, /^\/reset-password$/, /^\/email-confirmed$/, /^\/api\/auth\//, /^\/api\/health/, /^\/api\/signup$/, /^\/api\/cron\//, /^\/offline/, /^\/manifest/, /^\/sw\.js/, /^\/icons\//, /^\/favicon/];

/** Passes the request on with a fresh nonce; Next.js reads it from the request's policy header and tags its own scripts. */
function next(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const csp = contentSecurityPolicy(nonce, process.env.NODE_ENV === "development");
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("content-security-policy", csp);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set("content-security-policy", csp);
  return res;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PUBLIC.some((re) => re.test(pathname))) return next(request);
  if (!getSessionCookie(request)) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return next(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:png|svg|ico|webmanifest|txt)$).*)"],
};
