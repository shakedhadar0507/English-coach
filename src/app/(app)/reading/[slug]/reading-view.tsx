"use client";

import { useMemo, useState } from "react";
import { Check, Languages, Volume2, X } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { Button, ButtonLink, Card, cn } from "@/components/ui";
import { speakSentences, stopSpeaking, type Accent } from "@/lib/client/speech";
import { splitSentences } from "@/lib/learning/words";
import { TapText } from "@/components/tap-text";
import { sfx } from "@/lib/client/sfx";
import type { TopicReading } from "../../../../../content/topics/readings";

export function ReadingView({ reading, accent, rate }: { reading: TopicReading; accent: Accent; rate: number }) {
  const { t } = useI18n();
  const [showHe, setShowHe] = useState(false);
  const [picked, setPicked] = useState<(number | null)[]>(reading.questions.map(() => null));
  const [saved, setSaved] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState<number | null>(null);
  const sentences = useMemo(() => splitSentences(reading.text), [reading.text]);
  const answered = picked.filter((p) => p !== null).length;
  const score = picked.filter((p, i) => p === reading.questions[i].answer).length;
  const allDone = answered === reading.questions.length;

  function choose(qi: number, oi: number) {
    if (picked[qi] !== null) return;
    const next = picked.map((p, i) => (i === qi ? oi : p));
    setPicked(next);
    if (oi === reading.questions[qi].answer) sfx.correct(); else sfx.wrong();
    if (next.every((p) => p !== null) && !saved) {
      setSaved(true);
      fetch("/api/daily/reading", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug: reading.slug }) }).catch(() => {});
    }
  }

  function play() {
    if (playing) { stopSpeaking(); setPlaying(false); setCurrent(null); return; }
    setPlaying(true);
    // Reading aloud is slower than the learner's normal speed, so every word is clear.
    speakSentences(sentences, { accent, rate: Math.max(0.5, rate * 0.65), onSentence: setCurrent })
      .catch(() => {}).finally(() => { setPlaying(false); setCurrent(null); });
  }

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-extrabold" dir="ltr" lang="en">{reading.title}</h1>
        <p className="text-muted">{reading.title_he}</p>
      </header>
      <Card className="flex flex-col gap-3">
        <div className="flex gap-2">
          <Button variant="secondary" className="min-h-10 px-3 text-sm" onClick={play} data-play-reading><Volume2 size={18} /> {t.bonus.listen}</Button>
          <Button variant="secondary" className="min-h-10 px-3 text-sm" onClick={() => setShowHe((v) => !v)} data-translate><Languages size={18} /> {showHe ? t.bonus.hideTranslation : t.bonus.showTranslation}</Button>
        </div>
        <p className="text-lg leading-relaxed" dir="ltr" lang="en">
          {sentences.map((x, i) => <span key={i} className={cn("rounded transition-colors", current === i && "bg-primary-bg")} data-sentence={i}><TapText text={x} /> </span>)}
        </p>
        <p className="text-sm text-muted">{t.tap.hint}</p>
        {showHe && <p className="leading-relaxed text-muted border-t border-border pt-3" dir="rtl" lang="he" data-translation>{reading.text_he}</p>}
      </Card>
      <ol className="flex flex-col gap-4">
        {reading.questions.map((q, qi) => (
          <li key={qi}>
            <Card className="flex flex-col gap-3">
              <p className="font-bold" dir="ltr" lang="en">{qi + 1}. <TapText text={q.q} /></p>
              {showHe && <p className="text-sm text-muted" dir="rtl">{q.q_he}</p>}
              <div className="grid gap-2">
                {q.options.map((o, oi) => {
                  const p = picked[qi];
                  const state = p === null ? "idle" : oi === q.answer ? "correct" : oi === p ? "wrong" : "dim";
                  return (
                    <button key={oi} type="button" disabled={p !== null} onClick={() => choose(qi, oi)} data-option={oi} data-state={state} dir="ltr" lang="en"
                      className={cn("flex items-center gap-2 w-full rounded-2xl border-2 border-b-4 px-4 py-3 text-start font-semibold transition-all active:translate-y-[2px] active:border-b-2",
                        state === "idle" && "bg-card border-border hover:border-blue",
                        state === "correct" && "bg-success-bg border-success-brand text-success",
                        state === "wrong" && "bg-danger-bg border-danger text-danger",
                        state === "dim" && "bg-card border-border opacity-50")}>
                      <span className="flex-1">{o}</span>
                      {state === "correct" && <Check size={18} strokeWidth={3} />}
                      {state === "wrong" && <X size={18} strokeWidth={3} />}
                    </button>
                  );
                })}
              </div>
            </Card>
          </li>
        ))}
      </ol>
      {allDone && (
        <div className="hero-gradient rounded-3xl p-5 text-center flex flex-col gap-3" data-reading-done>
          <p className="text-xl font-extrabold">{t.bonus.score.replace("{n}", String(score)).replace("{m}", String(reading.questions.length))}</p>
          <ButtonLink href="/reading" variant="secondary">{t.bonus.finish}</ButtonLink>
        </div>
      )}
    </div>
  );
}
