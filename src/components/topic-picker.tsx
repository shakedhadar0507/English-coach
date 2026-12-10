"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { Button, Notice, cn } from "@/components/ui";

export interface TopicOption { slug: string; he: string; en: string; emoji: string; count: number }
/** Same limit as the server: no more topics than daily words. */
export const MAX_TOPICS = 5;

/** Multi-select grid of the 20 topics (up to 5). Saves to /api/topics and calls onSaved. */
export function TopicPicker({ topics, initial, onSaved, cta }: { topics: TopicOption[]; initial: string[]; onSaved: (picked: string[]) => void; cta?: string }) {
  const { t, locale } = useI18n();
  const [picked, setPicked] = useState<string[]>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const full = picked.length >= MAX_TOPICS;
  const toggle = (s: string) => {
    if (picked.includes(s)) { setPicked(picked.filter((x) => x !== s)); setError(null); return; }
    if (full) { setError(t.topics.maxReached.replace("{n}", String(MAX_TOPICS))); return; }
    setPicked([...picked, s]); setError(null);
  };

  async function save() {
    if (!picked.length) { setError(t.topics.minOne); return; }
    setBusy(true); setError(null);
    try {
      const res = await fetch("/api/topics", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ topics: picked }) });
      if (!res.ok) throw new Error(String(res.status));
      onSaved(picked);
    } catch { setError(t.common.error); } finally { setBusy(false); }
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm font-semibold text-primary" aria-live="polite">{t.topics.selected.replace("{n}", String(picked.length)).replace("{max}", String(MAX_TOPICS))}</p>
      <ul className="grid grid-cols-2 gap-2.5">
        {topics.map((tp) => {
          const on = picked.includes(tp.slug);
          return (
            <li key={tp.slug}>
              <button type="button" onClick={() => toggle(tp.slug)} aria-pressed={on} data-topic={tp.slug}
                className={cn("relative w-full h-full min-h-20 rounded-2xl border-2 p-3 text-start transition-all active:scale-[0.97]",
                  on ? "border-primary bg-primary-bg shadow-[0_3px_0_var(--c-primary)]" : cn("border-border bg-card hover:border-primary/60", full && "opacity-50"))}>
                <span className="text-2xl leading-none" aria-hidden>{tp.emoji}</span>
                <span className="block mt-1.5 font-bold text-sm leading-snug">{locale === "he" ? tp.he : tp.en}</span>
                <span className="block text-xs text-muted mt-0.5">{t.topics.words.replace("{n}", String(tp.count))}</span>
                {on && <span className="absolute top-2 end-2 grid place-items-center h-6 w-6 rounded-full bg-primary text-on-primary"><Check size={15} strokeWidth={3} /></span>}
              </button>
            </li>
          );
        })}
      </ul>
      {error && <Notice tone="danger">{error}</Notice>}
      <div className="sticky bottom-24 md:bottom-4 z-10">
        <Button block onClick={save} disabled={busy} data-save-topics>{busy ? t.common.loading : cta ?? t.topics.save}</Button>
      </div>
    </div>
  );
}
