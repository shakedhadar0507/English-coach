"use client";

import { useState } from "react";
import { MailCheck } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { Button } from "@/components/ui";

/** Asks for email confirmation without blocking anything. Rendered only while the address isn't confirmed. */
export function VerifyEmail({ email }: { email: string }) {
  const { t } = useI18n();
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error" | "limited">("idle");

  async function send() {
    setState("busy");
    try {
      const res = await fetch("/api/account/verify", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
      setState(res.ok ? "sent" : res.status === 429 ? "limited" : "error");
    } catch { setState("error"); }
  }

  return (
    <section className="rounded-3xl border-2 border-blue/40 bg-blue-bg p-4 flex flex-col gap-3" data-verify-email={state}>
      <div className="flex items-start gap-3">
        <span className="grid place-items-center h-10 w-10 shrink-0 rounded-full bg-blue text-white"><MailCheck size={20} /></span>
        <div className="min-w-0">
          <p className="font-extrabold">{t.account.verifyTitle}</p>
          <p className="text-sm text-muted">{t.account.verifyBody}</p>
          <p className="text-sm text-muted break-all"><bdi dir="ltr">{email}</bdi></p>
        </div>
      </div>
      {state === "sent"
        ? <p className="text-sm font-semibold" role="status">{t.account.verifySent}</p>
        : <Button block onClick={send} disabled={state === "busy"}>{t.account.verifySend}</Button>}
      {(state === "error" || state === "limited") && <p className="text-sm text-danger" role="alert">{state === "limited" ? t.account.tooMany : t.account.mailFailed}</p>}
    </section>
  );
}
