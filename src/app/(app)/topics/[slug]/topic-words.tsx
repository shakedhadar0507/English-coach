"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { Button, Notice, cn } from "@/components/ui";

interface Row { id: string; lemma: string; he: string[]; picked: boolean; learned: boolean }

/** Checklist of a topic's words. Saves the marked ones, then moves to the next new topic (if any) or home. */
export function TopicWords({ slug, words, queue }: { slug: string; words: Row[]; queue: string[] }) {
  const { t } = useI18n();
  const router = useRouter();
  const [picked, setPicked] = useState<Set<string>>(new Set(words.filter((w) => w.picked).map((w) => w.id)));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const open = words.filter((w) => !w.learned);
  const toggle = (id: string) => setPicked((cur) => { const n = new Set(cur); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  async function save() {
    setBusy(true); setError(false);
    try {
      const res = await fetch("/api/topics/words", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug, words: [...picked] }) });
      if (!res.ok) throw new Error(String(res.status));
      const [next, ...rest] = queue;
      router.push(next ? `/topics/${next}${rest.length ? `?then=${rest.join(",")}` : ""}` : "/");
      router.refresh();
    } catch { setError(true); setBusy(false); }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <p className="flex-1 text-sm font-semibold text-primary" aria-live="polite" data-picked-count={picked.size}>
          {picked.size ? t.topics.pickedCount.replace("{n}", String(picked.size)) : t.topics.anyWord}
        </p>
        <button type="button" className="text-sm font-semibold text-primary px-2 py-1" onClick={() => setPicked(new Set(open.map((w) => w.id)))}>{t.topics.selectAll}</button>
        <button type="button" className="text-sm font-semibold text-muted px-2 py-1" onClick={() => setPicked(new Set())}>{t.topics.clearAll}</button>
      </div>
      <ul className="grid grid-cols-1 gap-2">
        {words.map((w) => {
          const on = picked.has(w.id);
          return (
            <li key={w.id}>
              <button type="button" onClick={() => toggle(w.id)} disabled={w.learned} aria-pressed={on} data-word={w.lemma}
                className={cn("w-full flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-start min-w-0 transition-colors",
                  w.learned ? "border-border bg-card opacity-60" : on ? "border-primary bg-primary-bg" : "border-border bg-card")}>
                <span className={cn("grid place-items-center h-6 w-6 shrink-0 rounded-md border-2", on ? "bg-primary border-primary text-on-primary" : "border-border")}>
                  {on && <Check size={15} strokeWidth={3} />}
                </span>
                <span className="flex-1 min-w-0 font-bold truncate" dir="ltr" lang="en">{w.lemma}</span>
                <span className="min-w-0 text-sm text-muted truncate" dir="rtl" lang="he">{w.he[0]}</span>
                {w.learned && <span className="text-xs font-semibold text-success shrink-0">{t.topics.learned}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {error && <Notice tone="danger">{t.common.error}</Notice>}
      <div className="sticky bottom-24 md:bottom-4 z-10">
        <Button block onClick={save} disabled={busy} data-save-words>{busy ? t.common.loading : queue.length ? t.topics.saveNext : t.topics.saveWords}</Button>
      </div>
    </div>
  );
}
