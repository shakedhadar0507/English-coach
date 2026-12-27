import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { runReminders } from "@/lib/server/push";

export const dynamic = "force-dynamic";

function bearerOk(req: Request, secret: string) {
  const got = req.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  const a = Buffer.from(got), b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * End-of-day reminder job. Vercel Cron calls it with GET once a day (see vercel.json).
 * When CRON_SECRET is set, Vercel sends it as a bearer token and it is required.
 * Without a secret the job runs only in the scheduled evening window.
 * Each learner is notified at most once per local day either way.
 */
const WINDOW_UTC = { fromMinute: 18 * 60, toMinute: 19 * 60 + 15 }; // cron is 18:00; the free plan may fire up to an hour late

function inWindow(now: Date) {
  const m = now.getUTCHours() * 60 + now.getUTCMinutes();
  return m >= WINDOW_UTC.fromMinute && m <= WINDOW_UTC.toMinute;
}

async function handle(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    if (!bearerOk(req, secret)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  } else if (!inWindow(new Date())) {
    return NextResponse.json({ skipped: "outside_schedule" });
  }
  return NextResponse.json(await runReminders());
}

export const GET = handle;
export const POST = handle;
