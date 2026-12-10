"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { Button, Notice, ProgressBar } from "@/components/ui";
import { TopicPicker, type TopicOption } from "@/components/topic-picker";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

/** Two steps: welcome, then choose topics. Finishing sets a default level (no placement test) and opens the app. */
export function OnboardingWizard({ topics, initialTopics, hasLevel }: { topics: TopicOption[]; initialTopics: string[]; hasLevel: boolean }) {
  const { t } = useI18n();
  const router = useRouter();
  const [step, setStep] = useState<"welcome" | "topics">("welcome");
  const [error, setError] = useState(false);

  async function finish() {
    setError(false);
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (timezone) await post("/api/preferences", { timezone });
      if (!hasLevel) await post("/api/level", { level: "B1" });
      await post("/api/onboarding/complete", {});
      router.replace("/");
      router.refresh();
    } catch { setError(true); }
  }

  return (
    <div className="flex flex-col gap-5">
      {step === "welcome" ? (
        <div className="flex flex-col gap-5">
          <div className="hero-gradient rounded-3xl p-6 flex flex-col gap-3">
            <h1 className="text-2xl font-extrabold">{t.onboarding.welcomeTitle}</h1>
            <p className="opacity-90">{t.onboarding.welcomeBody}</p>
          </div>
          <ul className="flex flex-col gap-2">
            {t.onboarding.welcomePoints.map((p) => (
              <li key={p} className="flex items-center gap-2 font-medium"><span className="grid place-items-center h-6 w-6 rounded-full bg-success-bg text-success"><Check size={14} strokeWidth={3} /></span>{p}</li>
            ))}
          </ul>
          <Button block onClick={() => setStep("topics")} data-onboarding-start>{t.onboarding.welcomeCta}</Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <ProgressBar value={0.7} label={t.topics.title} />
          <h1 className="text-xl font-extrabold">{t.topics.title}</h1>
          <p className="text-muted">{t.topics.subtitle}</p>
          <TopicPicker topics={topics} initial={initialTopics} onSaved={finish} cta={t.onboarding.finish} />
          {error && <Notice tone="danger">{t.common.error}</Notice>}
        </div>
      )}
    </div>
  );
}
