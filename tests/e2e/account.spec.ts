import { test, expect, devices, type Browser, type Page } from "@playwright/test";
import { smtpSink } from "./smtp-sink";

/**
 * Email confirmation, password reset and account deletion. Needs the server started with
 * SMTP_HOST=127.0.0.1 SMTP_PORT=2525 SMTP_USER=test@example.com SMTP_PASSWORD=test, and E2E_SMTP_PORT=2525 here.
 */
const PORT = Number(process.env.E2E_SMTP_PORT ?? 0);
const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const EMAIL = "mail@example.com", FIRST = "FirstPassword123", SECOND = "SecondPassword123";

/** Its own network address, so these sign-ins do not use up the per-address limit of the other tests. */
const phone = (browser: Browser) => browser.newPage({ ...devices["iPhone 13"], locale: "he-IL", baseURL: BASE, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.7" } });
const alert = (page: Page) => page.locator("form").getByRole("alert");
const signIn = (page: Page, password: string) => page.request.post("/api/auth/sign-in/email", { headers: { origin: BASE }, data: { email: EMAIL, password } });

test.describe.serial("Account emails and deletion", () => {
  test.skip(!PORT, "E2E_SMTP_PORT not set");
  const sink = smtpSink(PORT);
  let page: Page;
  test.beforeAll(async ({ browser }) => { await sink.start(); page = await phone(browser); });
  test.afterAll(async () => { await page?.close(); await sink.stop(); });

  test("a new person can use the app before confirming, and confirms with the emailed link", async ({ browser }) => {
    await page.goto("/login?invite=e2e-invite-token-0002");
    await page.getByLabel(/^(שם|Name)$/).fill("Mail");
    await page.getByLabel(/אימייל|Email/).fill(EMAIL);
    await page.getByLabel(/סיסמה|Password/).fill(FIRST);
    await page.getByRole("button", { name: /^(יצירת חשבון|Create account)$/ }).click();
    await page.waitForURL(/\/onboarding/);
    await page.locator("[data-onboarding-start]").click();
    await page.locator("[data-topic=sales]").click();
    await page.locator("[data-save-topics]").click();
    await page.waitForURL("/");
    await expect(page.locator("[data-verify-email]")).toBeVisible();
    await expect.poll(() => sink.link(EMAIL, "verify-email")).toBeTruthy();
    const before = sink.mails.length;
    await page.locator("[data-verify-email] button").click();
    await expect(page.locator("[data-verify-email=sent]")).toBeVisible();
    expect(sink.mails.length).toBe(before + 1);

    // The link opens in a browser that isn't signed in.
    const other = await phone(browser);
    await other.goto("/api/auth/verify-email?token=broken&callbackURL=%2Femail-confirmed");
    await expect(other.locator("[data-email-confirmed=false]")).toBeVisible();
    await other.goto(sink.link(EMAIL, "verify-email")!);
    await expect(other.locator("[data-email-confirmed=true]")).toBeVisible();
    await other.close();
    await page.goto("/");
    await expect(page.locator("[data-daily-card]")).toBeVisible();
    await expect(page.locator("[data-verify-email]")).toHaveCount(0);
  });

  test("password reset: same answer for unknown emails, one-time link, old sessions end", async ({ browser }) => {
    const other = await phone(browser);
    await other.goto("/login");
    await other.locator("[data-forgot]").click();
    const ask = async (email: string) => {
      await other.getByLabel(/אימייל|Email/).fill(email);
      await other.getByRole("button", { name: /שליחת קישור|Send link/ }).click();
      await expect(other.locator("form").getByRole("status")).toBeVisible();
      return other.locator("form").getByRole("status").innerText();
    };
    const count = sink.mails.length;
    const unknown = await ask("nobody@example.com");
    await other.reload();
    await other.locator("[data-forgot]").click();
    expect(await ask(EMAIL)).toBe(unknown);
    await expect.poll(() => sink.link(EMAIL, "reset-password")).toBeTruthy();
    expect(sink.mails.length).toBe(count + 1);

    const link = sink.link(EMAIL, "reset-password")!;
    await other.goto(link);
    await other.getByLabel(/סיסמה חדשה|New password/).fill("short");
    await other.getByRole("button", { name: /שמירת הסיסמה|Save password/ }).click();
    await expect(alert(other)).toBeVisible();
    await other.getByLabel(/סיסמה חדשה|New password/).fill(SECOND);
    await other.getByRole("button", { name: /שמירת הסיסמה|Save password/ }).click();
    await expect(other.locator("[data-reset=done]")).toBeVisible();

    // The phone that was signed in is signed out at once, the old password is dead, and the link can't be reused.
    await page.goto("/");
    await expect(page).toHaveURL(/\/login/);
    expect((await signIn(other, FIRST)).status()).toBe(401);
    await other.goto(link);
    await other.getByLabel(/סיסמה חדשה|New password/).fill("ThirdPassword123");
    await other.getByRole("button", { name: /שמירת הסיסמה|Save password/ }).click();
    await expect(other.locator("[data-reset=expired]")).toBeVisible();
    expect((await signIn(page, SECOND)).ok()).toBeTruthy();
    await other.close();
  });

  test("account deletion needs the password and removes everything", async () => {
    await page.goto("/settings");
    await page.locator("[data-delete-account]").click();
    const form = page.locator("[data-delete-form]");
    await form.getByRole("textbox").or(form.locator("input")).first().fill("wrong-password");
    await form.locator("button[type=submit]").click();
    await expect(alert(page)).toBeVisible();
    await form.locator("input").fill(SECOND);
    await form.locator("button[type=submit]").click();
    await page.waitForURL(/\/login\?deleted=1/);
    await expect(page.getByRole("status")).toBeVisible();
    expect((await page.request.get("/api/data/export")).status()).toBe(401);
    expect((await signIn(page, SECOND)).status()).toBe(401);
  });

  test("account routes refuse signed-out visitors", async ({ request }) => {
    expect((await request.post("/api/account/delete", { data: { password: "x" } })).status()).toBe(401);
    expect((await request.post("/api/account/verify", { data: {} })).status()).toBe(401);
    expect((await request.post("/api/auth/send-verification-email", { data: { email: EMAIL } })).status()).toBe(404);
  });
});
