"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { clearLocalData } from "@/lib/client/offline-queue";
import { Button, Notice } from "@/components/ui";

export function DeleteAccount() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    if (!password) { setError(t.account.passwordNeeded); return; }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/account/delete", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) });
      if (!res.ok) {
        setError(res.status === 403 ? t.account.wrongPassword : res.status === 429 ? t.account.tooMany : res.status === 409 ? t.account.previewBlocked : t.common.error);
        setBusy(false);
        return;
      }
    } catch { setError(t.common.offline); setBusy(false); return; }
    // Nothing of the account stays on this device either.
    navigator.serviceWorker?.controller?.postMessage("clear-pages");
    await clearLocalData();
    await navigator.serviceWorker?.getRegistration().then((r) => r?.pushManager?.getSubscription()).then((s) => s?.unsubscribe()).catch(() => {});
    window.location.href = "/login?deleted=1";
  }

  if (!open) return <Button variant="ghost" className="text-danger" onClick={() => setOpen(true)} data-delete-account><Trash2 size={18} /> {t.account.delete}</Button>;
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3 rounded-2xl border-2 border-danger p-4" noValidate data-delete-form>
      <p className="font-bold">{t.account.deleteTitle}</p>
      <p className="text-sm text-muted leading-relaxed">{t.account.deleteBody}</p>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">{t.account.deletePassword}</span>
        <input name="password" type="password" required maxLength={128} autoComplete="current-password" dir="ltr"
          className="min-h-12 rounded-xl border border-border bg-surface px-4 text-base focus:border-primary outline-none" />
      </label>
      {error && <Notice tone="danger">{error}</Notice>}
      <Button type="submit" variant="danger" disabled={busy} block>{t.account.deleteConfirm}</Button>
      <Button type="button" variant="ghost" disabled={busy} onClick={() => { setOpen(false); setError(null); }} block>{t.account.cancel}</Button>
    </form>
  );
}
