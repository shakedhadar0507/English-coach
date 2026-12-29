# Project status

Last updated: 2026-12-07. Verified locally against Postgres 16 with a production build (`next build` + `next start`).
Deployed on Vercel (free Hobby plan) since 2026-11-24, with a free Neon Postgres project; the earlier free Render service slept when idle (see docs/DEPLOYMENT.md).

Legend: ✅ implemented and tested · 🟡 implemented, not fully verified · ⛔ blocked · ❌ not implemented

## Core
| Feature | Status | Evidence / notes |
|---|---|---|
| Owner-only sign-in, sign-up disabled, DB allow-list | ✅ | E2E (sign-up API rejected, wrong password), integration test (allow-list trigger) |
| Sign-in rate limiting | ✅ | Observed 429 after 5 attempts/min in production mode |
| Row Level Security isolation | ✅ | 12 integration tests with two users |
| Hidden answer keys + server grading | ✅ | Integration test; unit tests for grading |
| Hebrew RTL default, English LTR, switch persists | ✅ | E2E |
| Light / dark / system theme | ✅ | E2E (dark persists after reload) |
| Onboarding (language, goals, accent, minutes) | ✅ | E2E |
| Adaptive placement test + results, retake, history, manual level | ✅ | E2E runs a full test; unit tests for the estimator. Capped at C1 |
| Daily plan (reviews, mistakes, lessons by weakness, productive task, new words) | ✅ | Unit tests; shown on Home in E2E |
| Lesson player (16 exercise types incl. word cards, match pairs, read aloud, translate to Hebrew; instruction on every exercise; sticky actions; sounds; summary) | ✅ | E2E completes a vocab lesson (cards + matching) and checks instructions |
| Content: 130 lessons, 2,776 exercises (median 20 per lesson), 597 words in 40 themed sets, reading course | ✅ | `npm run content:validate`: 0 errors |
| Tap any English word for its Hebrew meaning and the sentence in Hebrew; tap a second word for a phrase (own dictionary and written translations → Azure Translator, cached) | ✅ | E2E taps a word |
| Placement feedback after every answer + "I don't know" | ✅ | E2E checks right/wrong + correct option on every question |
| Daily reminder push at ~20:00 Israel time if no practice today (Vercel Cron, once per local day) | ✅ | Local end-to-end test: encrypted push delivered and decrypted; not resent same day; skipped after practice. Real iPhone delivery needs the app on the home screen |
| Vocabulary SRS (FSRS, flashcard/recognition/production, mastery needs production) | ✅ | Unit + integration tests; E2E learns words |
| Word library (search, filters, sort, save/difficult, personal words, word detail) | ✅ | E2E opens a word page; add-word form not E2E-tested (🟡 for that form) |
| Grammar guide + practice by topic | ✅ | Pages render in E2E |
| Listening (TTS player, speed, transcript, glossary, save word, questions, dictation) | 🟡 | Pages render in E2E; audio uses the device's speech engine and was not checked by ear |
| Writing tasks + history | ✅ / 🟡 | Without AI: saved with honest notice (E2E page). AI feedback verified only against a mock provider |
| Recurring mistakes page + focused practice | 🟡 | Page renders; errors are recorded (verified in DB); focused-practice flow not E2E-tested |
| Progress dashboard (streaks, time, activity, skills, mistakes, AI cost) | ✅ | Renders real data in E2E |
| Floating notes button (draggable, notes saved per screen with context, earlier notes and their status shown) | ✅ | E2E: drag, position persists after reload, note saved and listed |
| Settings (all preferences, goals, budget ≤ $15, export, delete, sign out, install guide) | ✅ / 🟡 | Theme/language E2E-tested; export + delete verified via API script (`tests/api/data-flow.mjs`: no answer keys in export, confirmation required, onboarding reset). Push toggle needs a device |

## AI
| Feature | Status | Evidence / notes |
|---|---|---|
| Provider-agnostic client, per-feature flags, keys server-side | ✅ | Mock-provider flow |
| Atomic monthly budget + cost tracking | ✅ | Integration test (concurrency) + mock flow (`budget_exceeded` at $0 cap) |
| Writing feedback with grounding | 🟡 | Mock provider only; real model quality unverified |
| Speaking coach: turn-based voice (browser STT/TTS) and text, inline corrections, end feedback | 🟡 | Mock provider for the API; real microphone/voice not tested on a device |
| Real-time voice (WebRTC) | ❌ | Requires a paid provider (~$27/month at 15 min/day, above the cap). UI shows it as unavailable |
| AI content generation (drafts → validator → human review) | 🟡 | Script runs and refuses when disabled; not run against a real model |
| Pronunciation scoring | ❌ | Needs audio analysis; the UI says so |

## Platform
| Feature | Status | Evidence / notes |
|---|---|---|
| PWA manifest, icons, service worker, offline page | ✅ | E2E checks manifest/SW/icons |
| Offline answering with outbox + hashed offline grading | 🟡 | Code paths exist; not exercised by automated tests |
| Push reminders (VAPID, cron endpoint, dedupe per day) | 🟡 | Code complete; needs deployed HTTPS + keys to verify delivery |
| iPhone install (Add to Home Screen) | 🟡 | Manifest + apple meta in place; not yet tried on a real iPhone |
| Deployment on Vercel + Neon | ✅ | Health returns db up; signed in as the owner and loaded 8 main screens on the live site in 0.3–0.5 s each with no page errors; notes button present |

## Content
| Item | Status | Notes |
|---|---|---|
| A1–C1 curriculum: 15 units, 45 lessons, 214 exercises | ✅ | Passes the validator with 0 errors (3 non-blocking warnings) |
| 18 grammar topics, 117 words, 24 listening clips, 53 placement items | ✅ | Validated and seeded |
| C2 content | ❌ | Not written; placement is capped at C1 and the app states this |
| Recorded human audio | ❌ | Listening uses on-device text-to-speech |

## Known limitations
- Vercel Hobby cron jobs run at most once a day, so push reminders need an external scheduler or a daily schedule.
- Speech recognition quality and voice availability vary by device and browser.
- No Content-Security-Policy header yet.
- Lint reports warnings from React Compiler advisory rules (downgraded from errors, see `eslint.config.mjs`).
