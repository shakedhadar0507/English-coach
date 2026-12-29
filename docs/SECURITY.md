# Security

## Access
- Invite only: `/api/signup` accepts allow-listed emails or a one-time invite link. Better Auth itself runs with `disableSignUp`, and a database trigger rejects any account whose
  email is not in `private.allowed_emails` (defense in depth if the auth layer were misconfigured).
- Passwords: minimum 10 characters, hashed by Better Auth (scrypt). Reset by an emailed one-time link (1 hour) when email is configured,
  or with the admin CLI. Both end every session at once; sessions are checked in the database on each request, with no cookie cache.
  The reset form answers the same for unknown addresses, and the email is sent after the response so timing doesn't tell either.
- Email confirmation: new sign-ups get a link (24 hours). It is requested, not required, so existing and invited people are never
  locked out. Before sign-up opens to everyone, decide whether unconfirmed accounts may keep using the app.
- Account emails contain no text typed by visitors, link only to the configured address, and are limited to 5 an hour per
  recipient and kind and 400 a day in total (Gmail allows 500).
- Sessions: HTTP-only cookies, `Secure` in production, SameSite=Lax, 30-day expiry with daily refresh.
- Sign-in rate limit (DB-backed): 5 attempts per minute per address and 20 per 15 minutes per account; 30 requests/min for other auth endpoints.
- Automated sign-ups: signed form stamp (minimum fill time, 12 h expiry, capped reuse), a hidden trap field, and DB-backed
  limits per address and overall. No third-party service or cookie is involved. This stops simple bots, not a determined
  attacker: a CAPTCHA-type check should be considered before opening sign-up to the public.
- `proxy.ts` redirects signed-out visitors; **every** page and API route still verifies the session on the server.

## Data isolation
- Row Level Security on every table. User requests run as `app_user` with `app.user_id` from the verified session.
- Answer keys live in tables with no policies; the app role cannot read them. Offline grading uses salted hashes.
- Auth tables are not granted to `app_user`. AI usage is read-only for users and written only by security-definer functions.
- Child rows (answers, plan items, turns, feedback) are checked by trigger to belong to the same user as their parent.
- Integration tests prove a second user cannot read or write the first user's rows.

## Request hardening
- All API input validated with zod (strict schemas for preferences; enums for everything user-selectable); 64 KB body limit.
- Cross-origin writes rejected (Origin must match Host) on top of SameSite cookies.
- Per-user, DB-backed limits on routes that call outside services or write freely (`src/lib/server/rate-limit.ts`).
- Push subscriptions are accepted only for the browser vendors' push services.
- Dynamic SQL column names come only from fixed allow-lists, never from input.
- Security headers in `next.config.ts`: `X-Frame-Options: DENY`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (microphone for this origin only).
- Content-Security-Policy with a per-request nonce, set in `src/proxy.ts` (`src/lib/server/csp.ts`): only the app's own scripts run,
  and pages connect to this site alone. Adding an embed, analytics or an external font means extending it there.
  Inline styles are allowed because React writes style attributes.
- Cron endpoint: when `CRON_SECRET` is set it is required (compared in constant time); without it the job runs only in its scheduled evening window.

## Secrets and AI
- `.env*` files are git-ignored (only `.env.example` is committed). Provider keys are server-only.
- Learner text sent to the AI is wrapped as data; prompts instruct the model to ignore instructions inside it.
- AI output is schema-validated and grounded against the learner's text.
- Monthly AI spend is capped per user (≤ $15, atomic reservation) and for all users together (`AI_MONTHLY_CAP_USD`, default $15).
  The overall check is not atomic, so simultaneous calls can pass it by a few cents.

## Privacy
- Raw audio is never uploaded or stored; speech recognition runs in the browser.
- Tapped words and sentences go to Azure Translator when its key is set: app text only, nothing about the learner.
- Text goes to an AI provider only when that feature is enabled. With a free tier (e.g. Gemini), the provider may use data
  to improve its services — documented in the AI guide.
- Export and delete of all learning data are available in Settings. Deleting the account asks for the password again and removes
  the account, all personal rows, its allow-list entry and pending links in one transaction. Only the month's AI spending total is
  kept, without any link to the person, so the app-wide ceiling still holds. Previews connected to live data refuse to delete accounts.
- Signing out clears the service worker's page cache.
