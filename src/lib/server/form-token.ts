import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { MIN_FILL_MS } from "@/lib/form-guard";

/**
 * Signed stamp placed in the sign-up form when the page is shown. It proves the form was really
 * opened, when, and lets the server cap how often one stamp is used. No cookies, no third party.
 */
const MAX_AGE_MS = 12 * 60 * 60_000;

const sign = (payload: string) => createHmac("sha256", `form-token|${process.env.AUTH_SECRET ?? ""}`).update(payload).digest("base64url");

export function issueFormToken(now = Date.now()): string {
  const payload = `${now}.${randomBytes(12).toString("base64url")}`;
  return `${payload}.${sign(payload)}`;
}

export function checkFormToken(token: string, now = Date.now()): "ok" | "invalid" | "expired" | "too_fast" {
  const i = token.lastIndexOf(".");
  if (i < 0) return "invalid";
  const payload = token.slice(0, i);
  const got = Buffer.from(token.slice(i + 1)), want = Buffer.from(sign(payload));
  if (got.length !== want.length || !timingSafeEqual(got, want)) return "invalid";
  const age = now - Number(payload.split(".")[0]);
  if (age > MAX_AGE_MS) return "expired";
  return age < MIN_FILL_MS ? "too_fast" : "ok";
}
