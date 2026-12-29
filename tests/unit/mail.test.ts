import { describe, expect, it } from "vitest";
import { buildMail } from "@/lib/server/mail";
import { previewOnLiveData } from "@/lib/server/services/account";

describe("account emails", () => {
  const link = "https://app.example/api/auth/verify-email?token=a.b&callbackURL=%2Femail-confirmed";
  it("carries the link in the plain text and escaped in the HTML", () => {
    for (const kind of ["verify", "reset"] as const) for (const locale of ["he", "en"] as const) {
      const m = buildMail(kind, locale, link);
      expect(m.text).toContain(link);
      expect(m.html).toContain(`href="${link.replace("&", "&amp;")}"`);
      expect(m.html).toContain(locale === "he" ? 'dir="rtl"' : 'dir="ltr"');
      expect(m.subject).not.toBe("");
    }
  });
  it("can't break out of the link attribute", () => {
    expect(buildMail("reset", "en", `https://x.example/"><script>`).html).not.toContain(`"><script>`);
  });
});

describe("previewOnLiveData", () => {
  it("is true only for a preview without its own database", () => {
    expect(previewOnLiveData({ VERCEL_ENV: "preview" })).toBe(true);
    expect(previewOnLiveData({ VERCEL_ENV: "preview", PREVIEW_DATABASE_URL: "x" })).toBe(false);
    expect(previewOnLiveData({ VERCEL_ENV: "production" })).toBe(false);
    expect(previewOnLiveData({})).toBe(false);
  });
});
