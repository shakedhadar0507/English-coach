"use client";

import { useEffect, useState } from "react";
import { Volume2, X } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { speak } from "@/lib/client/speech";
import { cn } from "./ui";

interface LookupResult { term: string; lemma: string | null; he: string[]; source: string }
const cache = new Map<string, Promise<LookupResult>>();

function lookup(term: string): Promise<LookupResult> {
  const key = term.toLowerCase();
  if (!cache.has(key)) {
    const p = fetch(`/api/vocab/lookup?q=${encodeURIComponent(key)}`).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return cache.get(key)!;
}

/** English text where every word can be tapped to see its Hebrew meaning. */
export function TapText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/([A-Za-z][A-Za-z'’-]*)/);
  return (
    <span className={className}>
      {parts.map((p, i) => (i % 2 === 1 ? (
        <span key={i} role="button" tabIndex={0} data-word
          onClick={(e) => { e.stopPropagation(); window.dispatchEvent(new CustomEvent("ec:lookup", { detail: p.replace(/’/g, "'") })); }}
          onKeyDown={(e) => { if (e.key === "Enter") window.dispatchEvent(new CustomEvent("ec:lookup", { detail: p })); }}
          className="cursor-pointer rounded decoration-dotted decoration-1 underline-offset-4 hover:underline active:bg-primary-bg">{p}</span>
      ) : <span key={i}>{p}</span>))}
    </span>
  );
}

/** Small speaker button that reads English text aloud with the device's voice. */
export function SpeakButton({ text, accent = "american", rate = 1, className, size = 20 }: { text: string; accent?: "american" | "british" | "australian"; rate?: number; className?: string; size?: number }) {
  const { t } = useI18n();
  return (
    <button type="button" aria-label={t.player.listen} onClick={(e) => { e.stopPropagation(); speak(text, { accent, rate }).catch(() => {}); }}
      className={cn("inline-grid place-items-center rounded-full p-2 text-primary hover:bg-primary-bg active:scale-90 transition-transform", className)}>
      <Volume2 size={size} aria-hidden />
    </button>
  );
}

/** Bottom sheet that shows the meaning of a tapped word. Mounted once in the app layout. */
export function WordPopover() {
  const { t } = useI18n();
  const [term, setTerm] = useState<string | null>(null);
  const [res, setRes] = useState<LookupResult | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const on = (e: Event) => {
      const w = (e as CustomEvent<string>).detail;
      setTerm(w); setRes(null); setFailed(false);
      speak(w, { accent: "american", rate: 0.9 }).catch(() => {});
      lookup(w).then((r) => setRes(r)).catch(() => setFailed(true));
    };
    window.addEventListener("ec:lookup", on);
    return () => window.removeEventListener("ec:lookup", on);
  }, []);

  if (!term) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] p-3 safe-bottom pointer-events-none">
      <div role="dialog" aria-label={t.tap.title} className="pointer-events-auto mx-auto max-w-md rounded-2xl border border-border bg-card shadow-xl p-4 animate-pop">
        <div className="flex items-center gap-2">
          <span dir="ltr" lang="en" className="text-xl font-bold">{term}</span>
          <SpeakButton text={term} />
          <button type="button" onClick={() => setTerm(null)} aria-label={t.common.close} className="ms-auto p-2 rounded-full text-muted hover:bg-surface active:scale-90"><X size={18} /></button>
        </div>
        {!res && !failed && <p className="text-muted mt-1">{t.common.loading}</p>}
        {failed && <p className="text-muted mt-1">{t.common.error}</p>}
        {res && (res.he.length ? (
          <>
            <p className="text-lg font-semibold mt-1" lang="he" dir="rtl">{res.he.join(", ")}</p>
            {res.lemma && res.lemma.toLowerCase() !== term.toLowerCase() && <p className="text-sm text-muted mt-1">{t.tap.baseForm}</p>}
            {res.lemma && res.lemma.toLowerCase() !== term.toLowerCase() && <p dir="ltr" lang="en" className="text-sm text-muted">{res.lemma}</p>}
            {res.source === "machine" && <p className="text-xs text-muted mt-2">{t.tap.machine}</p>}
          </>
        ) : <p className="text-muted mt-1">{t.tap.notFound}</p>)}
      </div>
    </div>
  );
}
