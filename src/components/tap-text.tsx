"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Volume2, X } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { speak } from "@/lib/client/speech";
import { phraseAt, wordSpans } from "@/lib/learning/words";
import { cn } from "./ui";

interface Range { from: number; to: number }
interface LookupResult extends Range { term: string; lemma: string | null; he: string[]; source: string; sentence_he: string | null; sentence_machine: boolean }
interface Tap { sentence: string; index: number }
const cache = new Map<string, Promise<LookupResult>>();

function lookup(sentence: string, { from, to }: Range, expand: boolean): Promise<LookupResult> {
  const q = new URLSearchParams({ s: sentence, from: String(from), to: String(to), expand: expand ? "1" : "0" }).toString();
  if (!cache.has(q)) {
    const p = fetch(`/api/vocab/lookup?${q}`).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
    p.catch(() => cache.delete(q));
    cache.set(q, p);
  }
  return cache.get(q)!;
}

/** The words of a sentence as tap targets, with the text between them left as it is. */
function Words({ sentence, selected, onTap }: { sentence: string; selected?: Range; onTap: (index: number) => void }) {
  const spans = wordSpans(sentence);
  return (
    <>
      {spans.map((w, i) => {
        const on = selected && i >= selected.from && i <= selected.to;
        return (
          <Fragment key={i}>
            {sentence.slice(i ? spans[i - 1].end : 0, w.start)}
            <span role="button" tabIndex={0} data-word={i} data-selected={on || undefined}
              onClick={(e) => { e.stopPropagation(); onTap(i); }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTap(i); } }}
              className={cn("cursor-pointer rounded decoration-dotted decoration-1 underline-offset-4 hover:underline active:bg-primary-bg", on && "bg-primary-bg text-primary font-bold")}>{sentence.slice(w.start, w.end)}</span>
          </Fragment>
        );
      })}
      {sentence.slice(spans.at(-1)?.end ?? 0)}
    </>
  );
}

/** One English sentence where every word can be tapped to see its meaning and the sentence in Hebrew. */
export function TapText({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      <Words sentence={text} onTap={(index) => window.dispatchEvent(new CustomEvent<Tap>("ec:lookup", { detail: { sentence: text, index } }))} />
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

/**
 * Bottom sheet for a tapped word: its meaning, and the whole sentence in Hebrew. The sentence is shown again inside,
 * and tapping another word there stretches the selection into a phrase. Mounted once in the app layout.
 */
export function WordPopover() {
  const { t } = useI18n();
  const [sentence, setSentence] = useState<string | null>(null);
  const [range, setRange] = useState<Range>({ from: 0, to: 0 });
  const [res, setRes] = useState<LookupResult | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef(0);

  const show = useCallback((s: string, r: Range, expand: boolean) => {
    const id = ++latest.current;
    setSentence(s); setRange(r); setRes(null); setFailed(false);
    speak(phraseAt(s, r.from, r.to), { accent: "american", rate: 0.9 }).catch(() => {});
    lookup(s, r, expand)
      .then((x) => { if (id === latest.current) { setRes(x); setRange({ from: x.from, to: x.to }); } })
      .catch(() => { if (id === latest.current) setFailed(true); });
  }, []);

  useEffect(() => {
    const on = (e: Event) => { const { sentence: s, index } = (e as CustomEvent<Tap>).detail; show(s, { from: index, to: index }, true); };
    window.addEventListener("ec:lookup", on);
    return () => window.removeEventListener("ec:lookup", on);
  }, [show]);

  if (sentence === null) return null;
  const term = phraseAt(sentence, range.from, range.to);
  const single = wordSpans(sentence).length === 1;
  // Outside the selection: stretch it. Inside a phrase: back to that one word.
  const tap = (i: number) => show(sentence, i < range.from ? { from: i, to: range.to } : i > range.to ? { from: range.from, to: i } : { from: i, to: i }, false);
  const otherForm = res?.lemma && res.lemma.toLowerCase() !== term.toLowerCase();
  return (
    <div className="fixed inset-x-0 bottom-0 z-[80] p-3 safe-bottom pointer-events-none">
      <div role="dialog" aria-label={t.tap.title} data-lookup className="pointer-events-auto mx-auto max-w-md max-h-[70dvh] overflow-y-auto rounded-2xl border border-border bg-card shadow-xl p-4 animate-pop">
        <div className="flex items-start gap-2">
          <span dir="ltr" lang="en" className="text-xl font-bold min-w-0" data-lookup-term>{term}</span>
          <SpeakButton text={term} className="-mt-1" />
          <button type="button" onClick={() => { latest.current++; setSentence(null); }} aria-label={t.common.close} className="ms-auto -mt-1 p-2 rounded-full text-muted hover:bg-surface active:scale-90"><X size={18} /></button>
        </div>
        <div aria-live="polite">
          {!res && !failed && <p className="text-muted mt-1">{t.common.loading}</p>}
          {failed && <p className="text-muted mt-1">{t.common.error}</p>}
          {res && res.he.length > 0 && <p className="text-lg font-semibold mt-1" lang="he" dir="rtl" data-lookup-he>{res.he.join(", ")}</p>}
          {res && otherForm && <p className="text-sm text-muted mt-1">{t.tap.baseForm} <span dir="ltr" lang="en">{res.lemma}</span></p>}
          {res && !res.he.length && !res.sentence_he && <p className="text-muted mt-1">{t.tap.notFound}</p>}
        </div>
        {!single && (
          <div className="mt-3 border-t border-border pt-3 flex flex-col gap-1">
            <p dir="ltr" lang="en" className="leading-relaxed"><Words sentence={sentence} selected={range} onTap={tap} /></p>
            {res?.sentence_he && <p lang="he" dir="rtl" className="font-semibold" data-sentence-he>{res.sentence_he}</p>}
            <p className="text-xs text-muted mt-1">{t.tap.extend}</p>
          </div>
        )}
        {res && (res.source === "machine" || (res.sentence_he && res.sentence_machine)) && <p className="text-xs text-muted mt-2" data-machine>{t.tap.machine}</p>}
      </div>
    </div>
  );
}
