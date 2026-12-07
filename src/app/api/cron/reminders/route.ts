import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { runReminders } from "@/lib/server/push";

export const dynamic = "force-dynamic";

function bearerOk(req: Request, secret: string) {
  const got = req.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  return got.length === secret.length && timingSafeEqual(Buffer.from(got), Buffer.from(secret));
}

/**
 * End-of-day reminder job. Vercel Cron calls it with GET once a day (see vercel.json).
 * When CRON_SECRET is set, Vercel sends it as a bearer token and it is required.
 * Without a secret the job is still safe to trigger: it only notifies learners who
 * have not practiced today, and at most once per learner per local day (dedupe key).
 */
async function handle(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && secret.length >= 16 && !bearerOk(req, secret)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await runReminders());
}

export const GET = handle;
export const POST = handle;
