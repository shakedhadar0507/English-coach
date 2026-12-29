"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/client";
import { MIN_FILL_MS } from "@/lib/form-guard";
import { Button, Card, Notice } from "@/components/ui";

export function LoginForm({ invite, formToken, canReset, startReset, deleted }: { invite?: string; formToken: string; canReset: boolean; startReset: boolean; deleted: boolean }) {
  const { t } = useI18n();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"in" | "up" | "forgot">(invite ? "up" : startReset && canReset ? "forgot" : "in");
  const [resetSent, setResetSent] = useState(false);

  const openedAt = useRef(0);
  useEffect(() => { openedAt.current = performance.now(); }, []);

  async function signIn(email: string, password: string) {
    return fetch("/api/auth/sign-in/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password, rememberMe: true }),
    });
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    try {
      if (mode === "forgot") {
        const res = await fetch("/api/auth/request-password-reset", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) });
        if (res.ok) setResetSent(true);
        else setError(res.status === 429 ? t.auth.rateLimited : res.status === 400 ? t.auth.emailInvalid : t.common.error);
        setBusy(false);
        return;
      }
      if (mode === "up") {
        if (password.length < 10) { setError(t.auth.passwordHint); setBusy(false); return; }
        // The server refuses forms sent faster than a person can type (autofill can be that fast), so wait out the rest.
        const wait = MIN_FILL_MS - (performance.now() - openedAt.current);
        if (wait > 0) await new Promise((r) => setTimeout(r, wait));
        const up = await fetch("/api/signup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: String(form.get("name") ?? "").trim(), email, password, invite, formToken, extra: String(form.get("contact_extra") ?? "") }) });
        if (!up.ok) { setError(up.status === 429 ? t.auth.rateLimited : up.status === 400 ? t.auth.formExpired : t.auth.notInvited); setBusy(false); return; }
      }
      const res = await signIn(email, password);
      if (res.status === 429) setError(t.auth.rateLimited);
      else if (!res.ok) setError(t.auth.invalid);
      else { router.replace("/"); router.refresh(); return; }
    } catch {
      setError(t.common.offline);
    }
    setBusy(false);
  }

  return (
    <Card className="w-full max-w-sm p-7">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 h-14 w-14 rounded-2xl bg-primary text-on-primary flex items-center justify-center text-2xl font-bold" aria-hidden>E</div>
        <h1 className="text-2xl font-bold">{t.app.name}</h1>
        <p className="text-muted mt-1 text-sm">{t.app.tagline}</p>
      </div>
      {deleted && <Notice tone="success" className="mb-4">{t.account.deleted}</Notice>}
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate data-mode={mode}>
        {mode === "up" && (
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">{t.auth.name}</span>
            <input name="name" required autoComplete="given-name"
              className="min-h-12 rounded-xl border border-border bg-surface px-4 text-base focus:border-primary outline-none" />
          </label>
        )}
        {mode === "up" && (
          // Invisible to people and screen readers; programs that fill in every field give themselves away.
          <div aria-hidden className="absolute h-px w-px overflow-hidden opacity-0" style={{ insetInlineStart: 0 }}>
            <input name="contact_extra" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" />
          </div>
        )}
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">{t.auth.email}</span>
          <input name="email" type="email" required autoComplete="email" dir="ltr" inputMode="email"
            className="min-h-12 rounded-xl border border-border bg-surface px-4 text-base focus:border-primary outline-none" />
        </label>
        {mode !== "forgot" && <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">{t.auth.password}</span>
          <input name="password" type="password" required autoComplete={mode === "up" ? "new-password" : "current-password"} dir="ltr" placeholder={mode === "up" ? t.auth.passwordHint : undefined}
            className="min-h-12 rounded-xl border border-border bg-surface px-4 text-base focus:border-primary outline-none" />
        </label>}
        {mode === "forgot" && <p className="text-sm text-muted leading-relaxed">{t.auth.forgotBody}</p>}
        {resetSent && <Notice tone="success">{t.auth.resetSent}</Notice>}
        {error && <Notice tone="danger">{error}</Notice>}
        <Button type="submit" disabled={busy} block>{mode === "forgot" ? t.auth.forgotSend : busy ? (mode === "up" ? t.auth.signingUp : t.auth.signingIn) : (mode === "up" ? t.auth.signUp : t.auth.signIn)}</Button>
      </form>
      {canReset && mode === "in" && <button type="button" className="mt-4 w-full text-sm font-semibold text-primary py-2" data-forgot onClick={() => { setMode("forgot"); setError(null); setResetSent(false); }}>{t.auth.forgotLink}</button>}
      <button type="button" className="mt-4 w-full text-sm font-semibold text-primary py-2" data-toggle-signup
        onClick={() => { setMode(mode === "in" ? "up" : "in"); setError(null); }}>{mode === "in" ? t.auth.firstTime : mode === "forgot" ? t.auth.backToSignIn : t.auth.haveAccount}</button>
      <p className="mt-6 text-xs text-muted text-center leading-relaxed">{t.auth.privateApp}{!canReset && <><br />{t.auth.forgot}</>}</p>
    </Card>
  );
}
