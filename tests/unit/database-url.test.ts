import { describe, expect, it } from "vitest";
import { databaseUrl } from "@/lib/database-url";

const PROD = "postgresql://o:p@ep-prod-1-pooler.us-west-2.aws.neon.tech/english_coach?sslmode=require";
const DEMO = "postgresql://o:p@ep-demo-2-pooler.us-west-2.aws.neon.tech/english_coach_demo?sslmode=require";

describe("databaseUrl", () => {
  it("uses DATABASE_URL in production and locally", () => {
    expect(databaseUrl({ VERCEL_ENV: "production", DATABASE_URL: PROD, PREVIEW_DATABASE_URL: DEMO })).toBe(PROD);
    expect(databaseUrl({ DATABASE_URL: PROD })).toBe(PROD);
    expect(() => databaseUrl({})).toThrow(/DATABASE_URL/);
  });
  it("uses only the demo database in previews", () => {
    expect(databaseUrl({ VERCEL_ENV: "preview", DATABASE_URL: PROD, PREVIEW_DATABASE_URL: DEMO })).toBe(DEMO);
    expect(databaseUrl({ VERCEL_ENV: "preview", PREVIEW_DATABASE_URL: DEMO })).toBe(DEMO);
  });
  it("never falls back to production from a preview", () => {
    expect(() => databaseUrl({ VERCEL_ENV: "preview", DATABASE_URL: PROD })).toThrow(/PREVIEW_DATABASE_URL/);
  });
  it("refuses the production database as the demo one, pooled or direct", () => {
    for (const same of [PROD, PROD.replace("-pooler", ""), PROD.replace("o:p", "x:y")]) {
      expect(() => databaseUrl({ VERCEL_ENV: "preview", DATABASE_URL: PROD, PREVIEW_DATABASE_URL: same })).toThrow(/same database/);
    }
  });
});
