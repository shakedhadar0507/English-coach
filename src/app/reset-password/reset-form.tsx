"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/client";
import { Button, ButtonLink, Card, Notice } from "@/components/ui";

export function ResetForm({ token }: { token: string }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<"form" | "done" | "expired">(token ? "form" : "expired");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const newPassword = String(new FormData(e.currentTarget).get("password"));
    if (newPassword.length < 10) { setError(t.auth.passwordHint); return; }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/reset-password", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token, newPassword }) });
      if (res.ok) setState("done");
      else if (res.status === 429) setError(t.auth.rateLimited);
      else if (res.status === 400) setState("expired");
      else setError(t.common.error);
    } catch { setError(t.common.offline); }
    setBusy(false);
  }

  return (
    <Card className="w-full max-w-sm p-7 flex flex-col gap-4" data-reset={state}>
      <h1 className="text-2xl font-bold text-center">{t.auth.resetTitle}</h1>
      {state === "form" && (
        <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">{t.auth.newPassword}</span>
            <input name="password" type="password" required maxLength={128} autoComplete="new-password" dir="ltr" placeholder={t.auth.passwordHint}
              className="min-h-12 rounded-xl border border-border bg-surface px-4 text-base focus:border-primary outline-none" />
          </label>
          {error && <Notice tone="danger">{error}</Notice>}
          <Button type="submit" disabled={busy} block>{t.auth.resetSave}</Button>
        </form>
      )}
      {state === "done" && <><Notice tone="success">{t.auth.resetDone}</Notice><ButtonLink href="/login" block>{t.auth.signIn}</ButtonLink></>}
      {state === "expired" && <><Notice tone="warning">{t.auth.resetExpired}</Notice><ButtonLink href="/login?forgot=1" block>{t.auth.forgotLink}</ButtonLink></>}
    </Card>
  );
}
