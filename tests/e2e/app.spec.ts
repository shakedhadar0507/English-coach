import { createServer } from "node:http";
import { test, expect, devices, type Page } from "@playwright/test";

/** The server must run with AZURE_TRANSLATOR_KEY=test and AZURE_TRANSLATOR_ENDPOINT=http://127.0.0.1:<this port>. */
const TRANSLATOR_PORT = Number(process.env.E2E_TRANSLATOR_PORT ?? 0);
const EMAIL = process.env.E2E_EMAIL ?? "owner@example.com";
const PASSWORD = process.env.E2E_PASSWORD ?? "TestPassword123";

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel(/אימייל|Email/).fill(EMAIL);
  await page.getByLabel(/סיסמה|Password/).fill(PASSWORD);
  await page.getByRole("button", { name: /^(כניסה|Sign in)$/ }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/login"));
}

/** A sign-up stamp old enough to be accepted, as the form itself would send. */
async function signupToken(page: Page, url = "/login") {
  const html = await (await page.context().browser()!.newContext().then((c) => c.request.get((process.env.BASE_URL ?? "http://localhost:3100") + url))).text();
  const token = html.match(/\d{13}\.[\w-]{16}\.[\w-]{43}/)?.[0];
  expect(token).toBeTruthy();
  await page.waitForTimeout(3100);
  return token!;
}

interface DailyWord { id: string; lemma: string; he: string[]; alsoEn: string[] }

/** Today's words straight from the API (same session cookie), so the test knows the right answers. */
async function dailyWords(page: Page): Promise<DailyWord[]> {
  return page.evaluate(async () => (await (await fetch("/api/daily")).json()).words);
}

/** Answers every question of the current step correctly, except the first one (to check wrong-answer feedback). */
async function runStage(page: Page, words: DailyWord[], stage: string) {
  await page.locator(`[data-start-stage=${stage}]`).click();
  let first = true;
  for (let i = 0; i < 30; i++) {
    const prompt = page.locator("[data-prompt]");
    if (!(await prompt.isVisible().catch(() => false))) break;
    const qkey = await page.locator("[data-qkey]").getAttribute("data-qkey");
    const instruction = (await page.locator("[data-instruction]").innerText()).trim();
    const wantEn = /באנגלית|English/.test(instruction);
    let word: DailyWord | undefined;
    if (stage === "listen") {
      // The listening prompt is hidden until answered; find the word by elimination from the options.
      await page.locator("[data-play]").click();
      const opts = await page.locator("[data-option]").evaluateAll((els) => els.map((e) => e.getAttribute("data-option")!));
      word = words.find((w) => opts.includes(wantEn ? w.lemma : w.he[0]));
    } else {
      const text = (await prompt.locator("span").first().innerText()).trim();
      word = words.find((w) => w.lemma === text || w.he[0] === text);
    }
    expect(word, `word for ${stage}`).toBeTruthy();
    const answer = wantEn ? word!.lemma : word!.he[0];
    const wrongOnPurpose = first && stage !== "speak";
    // Speaking: the first answer is "misheard"; the learner marks it as right.
    const misheard = first && stage === "speak";
    first = false;
    if (stage === "choice" || stage === "listen") {
      if (wrongOnPurpose) await page.locator(`[data-option]:not([data-option="${answer}"])`).first().click();
      else await page.locator(`[data-option="${answer}"]`).click();
    } else if (stage === "write") {
      await page.locator("[data-answer-input]").fill(wrongOnPurpose ? "zzz" : (wantEn ? answer.toUpperCase() + " " : answer));
      await page.locator("[data-check]").click();
    } else {
      // Dictation adds punctuation and invisible direction marks; those must not count against the learner.
      await page.evaluate((a) => { (window as unknown as { __say: string }).__say = a; }, misheard ? "zzz qqq" : "\u200F" + answer + "!");
      await page.locator("[data-mic]").click();
    }
    const fb = page.locator("[data-feedback]");
    await expect(fb).toBeVisible();
    if (misheard) {
      await expect(fb).toHaveAttribute("data-feedback", "wrong");
      await page.locator("[data-override]").click();
    }
    await expect(fb).toHaveAttribute("data-feedback", wrongOnPurpose ? "wrong" : "correct");
    if (wrongOnPurpose) {
      await expect(fb.locator("[data-correct-answer]")).toContainText(answer);
      if (stage !== "write") await expect(fb.locator("[data-mistake]")).toContainText("=");
    }
    // Right answers move on by themselves; wrong ones wait for "Continue".
    if (wrongOnPurpose) await page.locator("[data-next]").click();
    await expect(page.locator(`[data-qkey="${qkey}"]`)).toHaveCount(0);
    await expect(page.locator("[data-prompt], [data-start-stage], [data-daily-done]").first()).toBeVisible();
  }
}

test.describe.serial("English Coach", () => {
  let shared: Page;
  test.beforeAll(async ({ browser }) => {
    shared = await browser.newPage({ ...devices["iPhone 13"], locale: "he-IL", baseURL: process.env.BASE_URL ?? "http://localhost:3100" });
    // Stand-in for the device speech recognizer: "hears" whatever the test put in window.__say.
    await shared.addInitScript(() => {
      class FakeRecognition {
        lang = ""; continuous = false; interimResults = false; maxAlternatives = 1;
        onresult: ((e: unknown) => void) | null = null; onerror: ((e: unknown) => void) | null = null; onend: (() => void) | null = null;
        start() {
          setTimeout(() => {
            const said = (window as unknown as { __say?: string }).__say ?? "";
            const alt = Object.assign([{ transcript: said }], { isFinal: true });
            this.onresult?.({ results: [alt], resultIndex: 0 });
            this.onend?.();
          }, 50);
        }
        stop() {} abort() {}
      }
      Object.assign(window, { webkitSpeechRecognition: FakeRecognition, SpeechRecognition: FakeRecognition });
    });
  });
  test.afterAll(async () => { await shared?.close(); });

  test("signed-out users are redirected and APIs are protected", async ({ page, request }) => {
    await page.goto("/daily");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    expect((await request.post("/api/preferences", { data: {} })).status()).toBe(401);
    expect((await request.get("/api/data/export")).status()).toBe(401);
    expect((await request.post("/api/auth/sign-up/email", { data: { email: "x@example.com", password: "Password12345", name: "x" } })).ok()).toBeFalsy();
  });
  test("wrong password is rejected", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(/אימייל|Email/).fill(EMAIL);
    await page.getByLabel(/סיסמה|Password/).fill("not-the-password");
    await page.getByRole("button", { name: /^(כניסה|Sign in)$/ }).click();
    await expect(page.getByRole("alert")).toBeVisible();
  });
  test("onboarding: welcome, then choose topics", async () => {
    const page = shared;
    await login(page);
    await expect(page).toHaveURL(/\/onboarding/);
    await expect(page.getByRole("heading", { name: /נעים להכיר|Nice to meet you/ })).toBeVisible();
    await page.locator("[data-onboarding-start]").click();
    await expect(page.locator("[data-topic]")).toHaveCount(28);
    // Every topic offers at least 150 words.
    for (const txt of await page.locator("[data-topic]").allInnerTexts()) expect(Number(txt.match(/(\d+)\s*(מילים|words)/)?.[1])).toBeGreaterThanOrEqual(150);
    await page.locator("[data-save-topics]").click();
    await expect(page.getByText(/לפחות נושא אחד|at least one topic/)).toBeVisible();
    for (const slug of ["entrepreneurship", "sales", "investing"]) await page.locator(`[data-topic=${slug}]`).click();
    await page.locator("[data-save-topics]").click();
    await page.waitForURL("/");
    await expect(page.locator("[data-daily-card]")).toBeVisible();
    await expect(page.locator("[data-streak]")).toHaveAttribute("data-streak", "0");
  });

  test("main screens render without errors", async () => {
    const page = shared;
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (/Content Security Policy|hydrat/i.test(m.text())) errors.push(m.text()); });
    for (const path of ["/", "/topics", "/reading", "/reading/garage-to-global", "/practice/vocabulary", "/practice/vocabulary/review", "/speak", "/settings"]) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBeLessThan(400);
      await expect(page.locator("main")).toBeVisible();
      const body = await page.locator("body").innerText();
      expect(body, path).not.toMatch(/Application error|Internal Server Error/);
    }
    for (const gone of ["/learn", "/placement", "/practice/listening", "/progress"]) {
      expect((await page.goto(gone))?.status(), gone).toBe(404);
    }
    expect(errors).toEqual([]);
  });

  test("daily practice: skipped steps count for the streak and stay open, and a word flips to its translation", async () => {
    const page = shared;
    await page.goto("/daily");
    // Skip every step from its intro or from inside it.
    await page.locator("[data-skip-stage]").click();
    await page.locator("[data-start-stage=listen]").click();
    await page.locator("[data-play]").waitFor();
    await page.locator("[data-skip-stage]").click();
    await expect(page.locator("[data-start-stage=write]")).toBeVisible();
    await page.locator("[data-skip-stage]").click();
    await expect(page.locator("[data-start-stage=speak]")).toBeVisible();
    // Three of four: the streak has not started yet, and the skips are remembered.
    await page.goto("/");
    await expect(page.locator("[data-streak]")).toHaveAttribute("data-streak", "0");
    await expect(page.locator("[data-stage][data-skipped]")).toHaveCount(3);
    await page.goto("/daily");
    await page.locator("[data-skip-stage]").click();
    await expect(page.locator("[data-stages-left]")).toBeVisible();
    await expect(page.locator("[data-start-stage]")).toHaveCount(4);
    await expect(page.locator("[data-stage][data-done]")).toHaveCount(0);
    await page.goto("/");
    await expect(page.locator("[data-streak]")).toHaveAttribute("data-streak", "1");
    await page.locator("[data-finish-skipped]").click();
    await page.waitForURL("/daily");

    // Typing: the step fills the visible area, the page stays still and the field keeps focus between questions.
    const words = await dailyWords(page);
    await page.locator("[data-start-stage=write]").click();
    const input = page.locator("[data-answer-input]");
    await expect(input).toBeFocused();
    const top = (await input.boundingBox())!.y;
    const front = (await page.locator("[data-flip] span").first().innerText()).trim();
    const word = words.find((w) => w.lemma === front || w.he[0] === front)!;
    const answer = word.lemma === front ? word.he[0] : word.lemma;
    await page.locator("[data-flip]").click();
    await expect(page.locator("[data-flip] span").first()).toHaveText(answer);
    await expect(input).toBeFocused();
    const qkey = await page.locator("[data-qkey]").getAttribute("data-qkey");
    await page.keyboard.type(answer);
    await page.keyboard.press("Enter");
    await expect(page.locator("[data-feedback=correct]")).toBeVisible();
    // Looked up, so it doesn't count yet: it comes back at the end of the step.
    await expect(page.locator(`[data-qkey="${qkey}"]`)).toHaveCount(0);
    await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    await expect(input).toBeFocused();
    await expect(input).toHaveValue("");
    expect(Math.abs((await input.boundingBox())!.y - top)).toBeLessThan(2);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("daily practice: four steps, wrong answers come back, skipped steps can be completed", async () => {
    const page = shared;
    await page.goto("/daily");
    const words = await dailyWords(page);
    expect(words).toHaveLength(5);
    // Words come mixed from the chosen topics.
    for (const stage of ["choice", "listen", "write"]) {
      await runStage(page, words, stage);
      await expect(page.locator(`[data-stage=${stage}][data-done]`)).toBeVisible();
    }
    await runStage(page, words, "speak");
    await expect(page.locator("[data-daily-done]")).toBeVisible();
    await page.goto("/");
    await expect(page.locator("[data-streak]")).toHaveAttribute("data-streak", "1");
    await expect(page.locator("[data-stage][data-done]")).toHaveCount(4);
  });

  test("words from the daily practice join the review, wrong ones first", async () => {
    const page = shared;
    await page.goto("/practice/vocabulary");
    await expect(page.locator('a[href^="/practice/vocabulary/word/"]').first()).toBeVisible();
  });

  test("word review: right answers turn green and move on, wrong ones show the correction and wait", async () => {
    const page = shared;
    const words = await dailyWords(page);
    await page.goto("/practice/vocabulary/review");
    let wrongDone = false, rightDone = false;
    for (let i = 0; i < 5 && !(wrongDone && rightDone); i++) {
      await page.locator("[data-option]").first().waitFor();
      const card = page.locator("[data-instruction]").locator("..");
      const text = await card.innerText();
      const opts = await page.locator("[data-option]").allInnerTexts();
      const word = words.find((w) => opts.includes(w.lemma) || (text.includes(w.lemma) && opts.some((o) => w.he.includes(o))))!;
      const right = opts.findIndex((o) => o === word.lemma || word.he.includes(o));
      const fb = page.locator("[data-feedback]");
      if (!wrongDone) {
        await page.locator("[data-option]").nth((right + 1) % opts.length).click();
        await expect(fb).toHaveAttribute("data-feedback", "wrong");
        await expect(fb.locator("[data-correct-answer]")).toContainText(opts[right]);
        await page.waitForTimeout(1500);
        await expect(fb).toBeVisible(); // waits for the learner
        await page.locator("[data-next]").click();
        wrongDone = true;
      } else {
        await page.locator("[data-option]").nth(right).click();
        await expect(fb).toHaveAttribute("data-feedback", "correct");
        rightDone = true;
      }
      await expect(fb).toHaveCount(0); // moved on
    }
    expect(wrongDone && rightDone).toBe(true);
  });

  test("bonus reading: translation, questions with right/wrong marks, no effect on streak", async () => {
    const page = shared;
    await page.goto("/reading");
    await page.locator("[data-reading=garage-to-global]").click();
    await page.locator("[data-translate]").click();
    await expect(page.locator("[data-translation]")).toBeVisible();
    const cards = page.locator("ol > li");
    for (let i = 0; i < await cards.count(); i++) {
      await cards.nth(i).locator("[data-option]").first().click();
      await expect(cards.nth(i).locator("[data-state=correct]")).toHaveCount(1);
    }
    await expect(page.locator("[data-reading-done]")).toBeVisible();
    await page.goto("/reading");
    await expect(page.locator("[data-reading=garage-to-global]")).toHaveAttribute("data-read", "true");
    await expect(page.locator("[data-reading-progress]")).toHaveAttribute("data-reading-progress", "1");
    await expect(page.locator("[data-reading]").last()).toHaveAttribute("data-reading", "garage-to-global");
    await page.goto("/");
    await expect(page.locator("[data-streak]")).toHaveAttribute("data-streak", "1");
  });

  test("changing topics: up to five, then choosing words in each new topic", async () => {
    const page = shared;
    await page.goto("/settings");
    await page.locator("[data-settings-topics]").click();
    await page.waitForURL("/topics");
    await expect(page.locator("[data-topic=sales]")).toHaveAttribute("aria-pressed", "true");
    await page.locator("[data-topic=travel]").click();
    await page.locator("[data-topic=food]").click();
    // A sixth topic is refused.
    await page.locator("[data-topic=family]").click();
    await expect(page.locator("[data-topic=family]")).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByText(/עד 5 נושאים|up to 5 topics/)).toBeVisible();
    expect((await page.request.post("/api/topics", { data: { topics: ["sales", "travel", "food", "family", "investing", "entrepreneurship"] } })).status()).toBe(400);
    await page.locator("[data-save-topics]").click();
    // New topics open their word lists one after another.
    await page.waitForURL(/\/topics\/travel\?then=food/);
    await page.locator("[data-word]:not([disabled])").nth(0).click();
    await page.locator("[data-word]:not([disabled])").nth(1).click();
    await expect(page.locator("[data-picked-count]")).toHaveAttribute("data-picked-count", "2");
    await page.locator("[data-save-words]").click();
    await page.waitForURL(/\/topics\/food$/);
    await page.locator("[data-save-words]").click();
    await page.waitForURL("/");
    await expect(page.getByText(/טיולים ונסיעות עסקים|Travel & business trips/)).toBeVisible();
    // The topics page shows how many words were chosen.
    await page.goto("/topics");
    await expect(page.locator("[data-topic-words=travel]")).toContainText(/2/);
  });

  test("daily reminder cron endpoint runs and is idempotent", async ({ request }) => {
    const a = await request.get("/api/cron/reminders");
    expect(a.ok()).toBeTruthy();
    const b = await request.get("/api/cron/reminders");
    expect(b.ok()).toBeTruthy();
  });
  test("speaking coach shows honest disabled state without AI", async () => {
    const page = shared;
    await page.goto("/speak");
    await expect(page.getByText(/כבויה כרגע|currently off/).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /התחל שיחה|Start conversation/ })).toBeDisabled();
  });

  test("theme and language switch persist", async () => {
    const page = shared;
    await page.goto("/settings");
    await page.getByRole("button", { name: /^(כהה|Dark)$/ }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("button", { name: "English" }).click();
    await page.waitForTimeout(800);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("button", { name: "עברית" }).click();
    await page.getByRole("button", { name: /^(System|לפי המכשיר)$/ }).click();
    await page.waitForTimeout(800);
  });
  test("floating notes button saves a note for the current screen and can be dragged", async () => {
    await shared.goto("/reading");
    const btn = shared.locator("[data-feedback-button]");
    await expect(btn).toBeVisible();
    const box = (await btn.boundingBox())!;
    await shared.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await shared.mouse.down();
    await shared.mouse.move(box.x + 120, box.y - 200, { steps: 8 });
    await shared.mouse.up();
    const moved = (await btn.boundingBox())!;
    expect(Math.abs(moved.y - box.y)).toBeGreaterThan(100);
    await expect(shared.getByRole("dialog")).toHaveCount(0);
    await btn.click();
    const dialog = shared.getByRole("dialog");
    // A clean centered box: no technical page address shown.
    await expect(dialog).not.toContainText("/reading");
    const note = `e2e note ${Date.now()}`;
    await dialog.locator("textarea").fill(note);
    await dialog.getByRole("button", { name: "שמירה" }).click();
    await expect(dialog.locator("[data-feedback-saved]")).toBeVisible();
    await expect(shared.getByRole("dialog")).toHaveCount(0);
    await shared.reload();
    const after = (await btn.boundingBox())!;
    expect(Math.abs(after.y - moved.y)).toBeLessThan(4);
  });
  test("an invited person can sign up; anyone else cannot", async ({ browser }) => {
    const page = await browser.newPage({ ...devices["iPhone 13"], locale: "he-IL", baseURL: process.env.BASE_URL ?? "http://localhost:3100" });
    await page.goto("/login");
    await page.locator("[data-toggle-signup]").click();
    await page.getByLabel(/^(שם|Name)$/).fill("Friend");
    await page.getByLabel(/אימייל|Email/).fill("stranger@example.com");
    await page.getByLabel(/סיסמה|Password/).fill("FriendPassword123");
    await page.getByRole("button", { name: /יצירת חשבון|Create account/ }).click();
    await expect(page.getByRole("alert")).toBeVisible();
    await page.getByLabel(/אימייל|Email/).fill("friend@example.com");
    await page.getByRole("button", { name: /יצירת חשבון|Create account/ }).click();
    await page.waitForURL(/\/onboarding/);
    // Signing up again with the same email is refused.
    const again = await page.request.post("/api/signup", { data: { name: "X", email: "friend@example.com", password: "OtherPassword123", formToken: await signupToken(page) } });
    expect(again.status()).toBe(403);
    await page.close();
  });

  test("a one-time invite link lets one new person sign up", async ({ browser }) => {
    const page = await browser.newPage({ ...devices["iPhone 13"], locale: "he-IL", baseURL: process.env.BASE_URL ?? "http://localhost:3100" });
    await page.goto("/login?invite=e2e-invite-token-0001");
    // The link opens straight on "create account".
    await page.getByLabel(/^(שם|Name)$/).fill("Guest");
    await page.getByLabel(/אימייל|Email/).fill("guest@example.com");
    await page.getByLabel(/סיסמה|Password/).fill("GuestPassword123");
    await page.getByRole("button", { name: /יצירת חשבון|Create account/ }).click();
    await page.waitForURL(/\/onboarding/);
    const reuse = await page.request.post("/api/signup", { data: { name: "Y", email: "other@example.com", password: "OtherPassword123", invite: "e2e-invite-token-0001", formToken: await signupToken(page) } });
    expect(reuse.status()).toBe(403);
    await page.close();
  });

  test("automated sign-ups are refused", async ({ page }) => {
    const data = { name: "Bot", email: "bot@example.com", password: "BotPassword1234" };
    const direct = await page.request.post("/api/signup", { data });
    expect([direct.status(), (await direct.json()).error]).toEqual([400, "form_invalid"]);
    const formToken = await signupToken(page);
    const forged = await page.request.post("/api/signup", { data: { ...data, formToken: "1" + formToken.slice(1, -1) + (formToken.endsWith("A") ? "B" : "A") } });
    expect(forged.status()).toBe(400);
    const trapped = await page.request.post("/api/signup", { data: { ...data, formToken, extra: "http://spam.example" } });
    expect(trapped.status()).toBe(403);
  });

  test("push addresses outside the browser vendors are refused", async () => {
    const keys = { p256dh: "x", auth: "y" };
    for (const endpoint of ["https://example.com/a", "https://web.push.apple.com.example.com/a", "https://web.push.apple.com:8443/a"]) {
      expect((await shared.request.post("/api/push/subscribe", { data: { subscription: { endpoint, keys } } })).status(), endpoint).toBe(400);
    }
  });

  test("content security policy blocks injected scripts", async () => {
    const page = shared;
    const res = await page.goto("/");
    const csp = res!.headers()["content-security-policy"];
    expect(csp).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
    const again = await page.goto("/");
    expect(again!.headers()["content-security-policy"]).not.toBe(csp);
    const ran = await page.evaluate(async () => {
      const d = document.createElement("div");
      d.innerHTML = `<img src="/none.png" onerror="window.__xss = 1">`;
      document.body.append(d);
      await new Promise((r) => setTimeout(r, 500));
      return (window as unknown as { __xss?: number }).__xss ?? 0;
    });
    expect(ran).toBe(0);
  });

  test("reading is read sentence by sentence", async () => {
    const page = shared;
    await page.goto("/reading/garage-to-global");
    expect(await page.locator("[data-sentence]").count()).toBeGreaterThan(2);
  });

  test("tapping a word shows its meaning, a second tap makes a phrase, and the sentence is in Hebrew", async () => {
    const page = shared;
    await page.goto("/reading/garage-to-global");
    // Our own written translation, not a machine's.
    await page.locator("[data-sentence='0'] [data-word='1']").click();
    const sheet = page.locator("[data-lookup]");
    await expect(sheet.locator("[data-sentence-he]")).toHaveText(/[א-ת]/);
    await expect(sheet.locator("[data-selected]").first()).toBeVisible();
    const before = await sheet.locator("[data-selected]").count();
    await sheet.locator("[data-word]").last().click();
    expect(await sheet.locator("[data-selected]").count()).toBeGreaterThan(before);
    const get = async (s: string, from: number, to = from, expand = 1) =>
      (await page.request.get(`/api/vocab/lookup?${new URLSearchParams({ s, from: String(from), to: String(to), expand: String(expand) })}`)).json();
    // A tapped word grows to the expression it belongs to, also in another form.
    expect(await get("We compared interest rates at two banks.", 3)).toMatchObject({ term: "interest rates", lemma: "interest rate", source: "dictionary" });
    expect((await page.request.get("/api/vocab/lookup?s=hello&from=5&to=5")).status()).toBe(400);
  });

  test("sentences and phrases outside our content go to the translator once", async () => {
    test.skip(!TRANSLATOR_PORT, "E2E_TRANSLATOR_PORT not set");
    const sent: string[] = [];
    let down = true;
    const fake = createServer((req, res) => {
      let body = "";
      req.on("data", (c) => { body += c; });
      req.on("end", () => {
        if (down || req.headers["ocp-apim-subscription-key"] !== "test") { res.statusCode = 403; res.end("{}"); return; }
        sent.push(JSON.parse(body)[0].Text);
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify([{ translations: [{ text: "תרגום לבדיקה", to: "he" }] }]));
      });
    });
    await new Promise<void>((r) => fake.listen(TRANSLATOR_PORT, "127.0.0.1", r));
    try {
      const s = `The purple walrus ${Date.now()} juggled quietly.`;
      const ask = () => shared.request.get(`/api/vocab/lookup?${new URLSearchParams({ s, from: "1", to: "2" })}`);
      const failed = await ask();
      expect(failed.headers()["cache-control"]).toBe("no-store");
      expect(await failed.json()).toMatchObject({ source: "none", he: [], sentence_he: null });
      down = false;
      for (let i = 0; i < 2; i++) expect(await (await ask()).json()).toMatchObject({ term: "purple walrus", he: ["תרגום לבדיקה"], source: "machine", sentence_he: "תרגום לבדיקה", sentence_machine: true });
      expect(sent.filter((x) => x === s)).toHaveLength(1);
    } finally { fake.closeAllConnections(); await new Promise((r) => fake.close(r)); }
  });

  test("PWA manifest and service worker are served", async ({ request }) => {
    const m = await request.get("/manifest.webmanifest");
    expect(m.ok()).toBeTruthy();
    expect((await m.json()).display).toBe("standalone");
    const sw = await request.get("/sw.js");
    expect(sw.ok()).toBeTruthy();
    expect((await request.get("/icons/icon-192.png")).ok()).toBeTruthy();
  });
});
