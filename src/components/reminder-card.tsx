"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { Button } from "@/components/ui";
import { enablePush, isStandalone, pushSupported } from "@/lib/client/push";

/** Home-screen card asking to turn on the daily reminder. Shown only in the installed app while notifications aren't decided yet. */
export function ReminderCard({ publicKey }: { publicKey: string | null }) {
  const { t } = useI18n();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { setShow(!!publicKey && pushSupported() && isStandalone() && Notification.permission === "default"); }, [publicKey]);
  if (!show || !publicKey) return null;
  return (
    <section className="rounded-3xl border-2 border-blue/40 bg-blue-bg p-4 flex flex-col gap-3" data-reminder-card>
      <div className="flex items-start gap-3">
        <span className="grid place-items-center h-10 w-10 shrink-0 rounded-full bg-blue text-white"><Bell size={20} /></span>
        <div className="min-w-0">
          <p className="font-extrabold">{t.home.reminderTitle}</p>
          <p className="text-sm text-muted">{t.home.reminderBody}</p>
        </div>
      </div>
      <Button block onClick={async () => {
        setBusy(true); setMsg(null);
        try {
          const p = await enablePush(publicKey);
          if (p === "granted") setShow(false); else setMsg(t.settings.pushDenied);
        } catch { setMsg(t.common.error); } finally { setBusy(false); }
      }} disabled={busy}>{t.home.reminderCta}</Button>
      {msg && <p className="text-sm text-muted">{msg}</p>}
    </section>
  );
}
