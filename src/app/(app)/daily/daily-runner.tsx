"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, Ear, Keyboard, ListChecks, Mic, PartyPopper, Square, Volume2, X } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { Button, ButtonLink, Notice, cn } from "@/components/ui";
import { speak, type Accent } from "@/lib/client/speech";
import { TapText } from "@/components/tap-text";
import { sfx } from "@/lib/client/sfx";
import { canRecord, deviceRecognition, recognizeOnce, recordClip } from "@/lib/client/word-speech";
import { useVisibleArea } from "@/lib/client/use-visible-area";
import { gradeSpoken, gradeTyped } from "@/lib/learning/daily-grade";

type Stage = "choice" | "listen" | "write" | "speak";
const STAGES: Stage[] = ["choice", "listen", "write", "speak"];
type Dir = "he2en" | "en2he";

export interface Word {
  id: string; lemma: string; pos: string; he: string[]; example: string | null; topic: string | null;
  alsoEn: string[]; wrongEn: string[]; wrongHe: string[]; heSpeak?: string; gloss?: Record<string, string>;
}
interface Q { key: string; word: Word; dir: Dir; options: string[]; tries: number }

const STAGE_STYLE: Record<Stage, { icon: typeof Mic; ring: string; bg: string; text: string }> = {
  choice: { icon: ListChecks, ring: "border-primary", bg: "bg-primary-bg", text: "text-primary" },
  listen: { icon: Ear, ring: "border-blue", bg: "bg-blue-bg", text: "text-blue" },
  write: { icon: Keyboard, ring: "border-success-brand", bg: "bg-success-bg", text: "text-success" },
  speak: { icon: Mic, ring: "border-teal", bg: "bg-teal-bg", text: "text-teal" },
};

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

function buildQueue(words: Word[]): Q[] {
  return shuffle(words.flatMap((w) => (["he2en", "en2he"] as Dir[]).map((dir) => ({
    key: `${w.id}-${dir}`, word: w, dir, tries: 0,
    options: shuffle(dir === "he2en" ? [w.lemma, ...w.wrongEn] : [w.he[0], ...w.wrongHe]),
  }))));
}

/** The answer the learner must produce, and every form that also counts. */
function answerOf(q: Q): { shown: string; accepted: string[]; lang: "en" | "he" } {
  return q.dir === "he2en"
    ? { shown: q.word.lemma, accepted: [q.word.lemma, ...q.word.alsoEn], lang: "en" }
    : { shown: q.word.he[0], accepted: q.word.he, lang: "he" };
}

export function DailyRunner({ words, doneStages, skippedStages, accent, rate, speechFallback, streak }: {
  words: Word[]; doneStages: Stage[]; skippedStages: Stage[]; accent: Accent; rate: number; speechFallback: boolean; streak: number;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [done, setDone] = useState<Stage[]>(doneStages);
  // Steps the learner passed over (e.g. listening in a quiet place). They count for the streak and stay open for the rest of the day.
  const [skipped, setSkipped] = useState<Stage[]>(skippedStages);
  const [skipping, setSkipping] = useState(false);
  const [skipFailed, setSkipFailed] = useState(false);
  const pending = STAGES.filter((s) => !done.includes(s));
  const stage = pending.find((s) => !skipped.includes(s)) ?? null;
  const [started, setStarted] = useState(false);

  const skip = async () => {
    if (!stage || skipping) return;
    setSkipping(true); setSkipFailed(false);
    try {
      const res = await fetch("/api/daily/stage", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ stage, skip: true }) });
      if (!res.ok) throw new Error(String(res.status));
      setSkipped((s) => [...s, stage]); setStarted(false); window.scrollTo({ top: 0 });
      if (pending.every((s) => s === stage || skipped.includes(s))) router.refresh(); // fresh streak
    } catch { setSkipFailed(true); } finally { setSkipping(false); }
  };

  if (!pending.length) return <Finished streak={streak} />;
  if (!stage) return <StagesLeft done={done} pending={pending} streak={streak} onPick={(s) => { setSkipped((x) => x.filter((y) => y !== s)); setStarted(true); }} />;
  if (!started) {
    return <StageIntro stage={stage} done={done} skipped={skipped} onStart={() => setStarted(true)} onSkip={skip} busy={skipping} failed={skipFailed} />;
  }
  return (
    <StageRun key={stage} stage={stage} words={words} accent={accent} rate={rate} speechFallback={speechFallback} onSkipStage={skip} skipping={skipping} skipFailed={skipFailed}
      onComplete={(s) => {
        const next = [...new Set([...done, s])];
        setDone(next); setStarted(false); window.scrollTo({ top: 0 });
        if (STAGES.every((x) => next.includes(x))) router.refresh(); // fresh streak for the finish screen
      }} exitLabel={t.daily.exit} />
  );
}

function StageMap({ done, skipped, current }: { done: Stage[]; skipped: Stage[]; current: Stage | null }) {
  const { t } = useI18n();
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label={t.daily.title}>
      {STAGES.map((s) => {
        const st = STAGE_STYLE[s];
        const Icon = st.icon;
        const isDone = done.includes(s), isSkipped = !isDone && s !== current && skipped.includes(s);
        return (
          <li key={s} className={cn("flex flex-col items-center gap-1 rounded-2xl border-2 py-2.5", isDone ? "border-success-brand bg-success-bg" : s === current ? cn(st.ring, st.bg) : isSkipped ? "border-dashed border-success-brand bg-card" : "border-border bg-card")}
            data-stage={s} data-done={isDone || undefined} data-skipped={isSkipped || undefined}>
            <span className={cn("grid place-items-center h-9 w-9 rounded-full", isDone ? "bg-success-brand text-white" : cn("bg-card", st.text))}>
              {isDone ? <Check size={18} strokeWidth={3} /> : <Icon size={18} />}
            </span>
            <span className="text-xs font-bold">{t.daily.stages[s]}</span>
            {isSkipped && <span className="text-[11px] leading-none text-success">{t.daily.skippedMark}</span>}
          </li>
        );
      })}
    </ol>
  );
}

/** Every step is done or skipped: the day counts, and the skipped steps can still be done today. */
function StagesLeft({ done, pending, streak, onPick }: { done: Stage[]; pending: Stage[]; streak: number; onPick: (s: Stage) => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-6 pt-2" data-stages-left>
      <h1 className="text-xl font-extrabold">{t.daily.laterTitle}</h1>
      <p className="text-2xl font-extrabold">🔥 {streak} <span className="text-sm font-semibold text-muted">{t.daily.days}</span></p>
      <StageMap done={done} skipped={pending} current={null} />
      <p className="text-muted">{t.daily.laterBody}</p>
      <div className="flex flex-col gap-3">
        <ButtonLink href="/" block>{t.daily.backHome}</ButtonLink>
        {pending.map((s) => <Button key={s} block variant="secondary" onClick={() => onPick(s)} data-start-stage={s}>{t.daily.doStage.replace("{s}", t.daily.stages[s])}</Button>)}
      </div>
    </div>
  );
}

function StageIntro({ stage, done, skipped, onStart, onSkip, busy, failed }: { stage: Stage; done: Stage[]; skipped: Stage[]; onStart: () => void; onSkip: () => void; busy: boolean; failed: boolean }) {
  const { t } = useI18n();
  const st = STAGE_STYLE[stage];
  const Icon = st.icon;
  return (
    <div className="flex flex-col gap-6 pt-2">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">{t.daily.title}</h1>
        <Link href="/" className="p-2 rounded-full text-muted hover:bg-card" aria-label={t.daily.exit}><X size={22} /></Link>
      </div>
      <StageMap done={done} skipped={skipped} current={stage} />
      <div className={cn("rounded-3xl border-2 p-6 text-center flex flex-col items-center gap-3", st.ring, st.bg)}>
        <span className={cn("grid place-items-center h-16 w-16 rounded-full bg-card", st.text)}><Icon size={32} /></span>
        <h2 className="text-2xl font-extrabold">{t.daily.stages[stage]}</h2>
        <p className="text-muted">{t.daily.stageDesc[stage]}</p>
      </div>
      <Button block onClick={onStart} data-start-stage={stage}>{done.length ? t.daily.continue : t.daily.start}</Button>
      <Button block variant="secondary" onClick={onSkip} disabled={busy} data-skip-stage>{t.daily.skipStageLong}</Button>
      {failed && <Notice tone="danger">{t.common.error}</Notice>}
      <p className="text-center text-xs text-muted">{t.daily.streakNote}</p>
    </div>
  );
}

function StageRun({ stage, words, accent, rate, speechFallback, onComplete, onSkipStage, skipping, skipFailed, exitLabel }: {
  stage: Stage; words: Word[]; accent: Accent; rate: number; speechFallback: boolean; onComplete: (s: Stage) => void; onSkipStage: () => void; skipping: boolean; skipFailed: boolean; exitLabel: string;
}) {
  const { t, locale } = useI18n();
  const initial = useMemo(() => buildQueue(words), [words]);
  const [queue, setQueue] = useState<Q[]>(initial);
  const [answered, setAnswered] = useState(0);
  const [result, setResult] = useState<null | { ok: boolean; picked?: string; heard?: string; marked?: boolean; overridden?: boolean }>(null);
  const [flipped, setFlipped] = useState(false); // the prompt currently shows its translation
  const [peeked, setPeeked] = useState(false); // the translation was seen before answering
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  // Typing: the step lives in the area above the keyboard, so the phone never scrolls the page.
  const area = useVisibleArea(stage === "write");
  const wrong = useRef(new Set<string>());
  const q = queue[0];
  const total = initial.length;

  // Single words are played a little slower than the learner's normal speed, so every sound is clear.
  const wordRate = Math.max(0.5, rate * 0.8);
  const say = (text: string, lang: "en" | "he") => { speak(text, { accent, rate: wordRate, lang }).catch(() => {}); };

  function finishQuestion(ok: boolean, extra: { picked?: string; heard?: string } = {}) {
    const marked = !ok && !wrong.current.has(q.word.id);
    setResult({ ok, ...extra, marked });
    if (peeked) wrong.current.add(q.word.id); // looked up: comes back for review like a mistake
    if (ok) sfx.correct(); else { sfx.wrong(); wrong.current.add(q.word.id); }
  }

  /** The recognizer can mishear a correct answer; the learner can say so and move on. */
  function overrideCorrect() {
    if (!result || result.ok) return;
    if (result.marked) wrong.current.delete(q.word.id);
    setResult({ ...result, ok: true, overridden: true });
    sfx.correct();
  }

  // A right answer moves on by itself after a short moment; a wrong one waits for "Continue".
  useEffect(() => {
    if (!result?.ok || saving) return;
    const timer = setTimeout(() => { next(); }, result.overridden ? 700 : 900);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  // A wrong answer comes back at the end of the step (speaking: once, so a recognizer problem can't trap the learner).
  // A right answer after peeking comes back once too.
  const comesBack = !!result && !!q && (result.ok ? peeked && q.tries < 1 : stage !== "speak" || q.tries < 1);

  async function next() {
    setResult(null); setFlipped(false); setPeeked(false);
    const rest = queue.slice(1);
    const requeue = comesBack ? [{ ...q, tries: q.tries + 1, options: shuffle(q.options) }] : [];
    if (!requeue.length) setAnswered((n) => n + 1);
    const nextQueue = [...rest, ...requeue];
    if (nextQueue.length) { setQueue(nextQueue); window.scrollTo({ top: 0 }); return; }
    setSaving(true); setError(false); setQueue([]);
    try {
      const res = await fetch("/api/daily/stage", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ stage, wrong: [...wrong.current] }) });
      if (!res.ok) throw new Error(String(res.status));
      sfx.done();
      onComplete(stage);
    } catch { setError(true); setQueue([q]); } finally { setSaving(false); }
  }

  if (!q) return <div className="grid place-items-center py-24 text-muted" aria-live="polite">{saving ? t.common.loading : null}</div>;
  const ans = answerOf(q);
  const promptText = q.dir === "he2en" ? q.word.he[0] : q.word.lemma;
  const promptLang: "en" | "he" = q.dir === "he2en" ? "he" : "en";
  const promptVoice = promptLang === "he" ? q.word.heSpeak ?? promptText : promptText;
  const st = STAGE_STYLE[stage];
  const typing = stage === "write";
  const SkipIcon = locale === "he" ? ChevronLeft : ChevronRight;
  // Pressing a button must not take focus from the answer field, or the keyboard would close and reopen.
  const keepFocus = typing ? (e: React.MouseEvent) => e.preventDefault() : undefined;

  return (
    <div className={cn("flex flex-col", typing ? "fixed inset-x-0 z-40 mx-auto max-w-3xl gap-3 overflow-y-auto overscroll-contain bg-surface px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3" : "gap-5 pt-1 pb-40")}
      style={typing ? { top: area?.top ?? 0, height: area ? area.height : "100dvh" } : undefined} data-qkey={q.key + "-" + q.tries}>
      <div className="flex items-center gap-3">
        <Link href="/" className="p-1.5 rounded-full text-muted hover:bg-card" aria-label={exitLabel}><X size={24} /></Link>
        <div className="flex-1 h-3 rounded-full bg-border overflow-hidden" role="progressbar" aria-label={t.daily.progressLabel} aria-valuemin={0} aria-valuemax={total} aria-valuenow={answered}>
          <div className={cn("h-full rounded-full transition-all duration-300", stage === "choice" ? "bg-primary" : stage === "listen" ? "bg-blue" : stage === "write" ? "bg-success-brand" : "bg-teal")} style={{ width: `${Math.min(100, (answered / total) * 100)}%` }} />
        </div>
        <span className={cn("text-xs font-bold rounded-full px-2.5 py-1", st.bg, st.text)}>{t.daily.stages[stage]}</span>
      </div>

      <div className="flex items-center justify-between gap-3">
      <p className="font-bold text-muted" data-instruction>
        {stage === "choice" ? (q.dir === "he2en" ? t.daily.pickEn : t.daily.pickHe)
          : stage === "listen" ? (q.dir === "he2en" ? t.daily.pickEn : t.daily.pickHe)
          : stage === "write" ? (q.dir === "he2en" ? t.daily.typeEn : t.daily.typeHe)
          : (q.dir === "he2en" ? t.daily.sayEn : t.daily.sayHe)}
      </p>
        <button type="button" onClick={onSkipStage} disabled={saving || skipping} data-skip-stage
          className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-border bg-card px-3 py-2 text-sm font-semibold text-muted active:scale-95 transition-transform">
          {t.daily.skipStage} <SkipIcon size={16} aria-hidden />
        </button>
      </div>

      {stage === "listen" ? (
        <ListenPrompt key={"p" + q.key + q.tries} text={promptText} lang={promptLang} reveal={!!result} onPlay={() => say(promptVoice, promptLang)} />
      ) : (
        <div className={cn("rounded-3xl bg-card border border-border text-center flex flex-col items-center", typing ? "p-3 gap-1" : "p-6 gap-2")} data-prompt data-flipped={flipped || undefined}>
          <button type="button" key={flipped ? "back" : "front"} onMouseDown={keepFocus} data-flip
            onClick={() => { if (!result) setPeeked(true); setFlipped((f) => !f); }}
            className={cn("w-full rounded-2xl px-2 py-1 flex flex-col items-center gap-1", flipped && "bg-primary-bg text-primary", (flipped || peeked) && "animate-flip")}>
            {flipped
              ? <span className="text-3xl font-extrabold" dir={ans.lang === "he" ? "rtl" : "ltr"} lang={ans.lang}>{ans.shown}</span>
              : <span className="text-3xl font-extrabold" dir={promptLang === "he" ? "rtl" : "ltr"} lang={promptLang}>{promptText}</span>}
            <span className="text-xs font-normal text-muted">{flipped ? t.daily.peekBack : t.daily.peek}</span>
          </button>
          {/* When typing, the row keeps its place for Hebrew prompts too, so the field below never moves. */}
          {(promptLang === "en" || typing) && (
            <button type="button" onMouseDown={keepFocus} onClick={() => say(promptText, "en")} className={cn("inline-flex items-center gap-1 text-sm text-primary font-semibold p-1", promptLang !== "en" && "invisible")} aria-label={t.daily.tapToHear}>
              <Volume2 size={18} /> {t.daily.tapToHear}
            </button>
          )}
        </div>
      )}

      {(stage === "choice" || stage === "listen") && (
        <Options key={"o" + q.key + q.tries} options={q.options} correct={ans.shown} lang={ans.lang} result={result}
          onPick={(o) => { if (result) return; finishQuestion(o === ans.shown, { picked: o }); if (ans.lang === "en") say(ans.shown, "en"); }} />
      )}
      {stage === "write" && <TypeAnswer question={q.key + q.tries} lang={ans.lang} locked={!!result} correct={!!result?.ok} onNext={next} onSubmit={(v) => { const ok = gradeTyped(v, ans.accepted, ans.lang); finishQuestion(ok, { picked: v }); if (ans.lang === "en") say(ans.shown, "en"); }} />}
      {stage === "speak" && <SpeakAnswer key={"s" + q.key + q.tries} lang={ans.lang} disabled={!!result} correct={!!result?.ok} fallback={speechFallback}
        onResult={(alts) => finishQuestion(gradeSpoken(alts, ans.accepted, ans.lang), { heard: alts[0] ?? "" })}
        onSkip={() => finishQuestion(false)} />}

      {(error || skipFailed) && <Notice tone="danger">{t.common.error}</Notice>}

      {/* A right answer only turns green in place; a panel appears for mistakes alone. */}
      {result?.ok && <span className="sr-only" role="status" data-feedback="correct">{t.daily.correct}</span>}
      {result && !result.ok && (
        <div style={typing && area ? { bottom: "auto", top: area.top + area.height, transform: "translateY(-100%)", maxHeight: area.height } : undefined}
          className={cn("fixed inset-x-0 bottom-0 z-[70] max-h-dvh overflow-y-auto p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] rounded-t-3xl", "bg-danger-bg border-4 border-b-0 border-danger shadow-2xl")} data-feedback="wrong" role="status">
          <div className="mx-auto max-w-3xl flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <span className="grid place-items-center h-10 w-10 shrink-0 rounded-full text-white bg-danger"><X size={22} strokeWidth={3} /></span>
              <div className="flex-1 min-w-0">
                <p className="text-lg font-extrabold text-danger">{t.daily.wrong}</p>
                {result.picked && result.picked.trim() && (
                  <p className="text-sm" data-mistake>{t.daily.youChose}{" "}
                    <span dir="auto" className="font-bold">{result.picked}</span>
                    {q.word.gloss?.[result.picked] && <> = <span dir="auto">{q.word.gloss[result.picked]}</span></>}
                  </p>
                )}
                <p className="font-semibold" data-correct-answer>{t.daily.correctAnswer}{" "}
                  <span dir={ans.lang === "he" ? "rtl" : "ltr"} lang={ans.lang} className="inline-block font-extrabold rounded-lg border-2 border-success-brand bg-success-bg text-success px-2 py-0.5">{ans.shown}</span>
                </p>
                {result.heard !== undefined && result.heard !== "" && <p className="text-sm text-muted">{t.daily.youSaid} <span dir="auto">{result.heard}</span></p>}
                <p className="text-sm mt-1"><span dir="ltr" lang="en" className="font-bold">{q.word.lemma}</span> · <span dir="rtl">{q.word.he.slice(0, 2).join(" / ")}</span></p>
                {q.word.example && <p className="text-sm text-muted" dir="ltr" lang="en"><TapText text={q.word.example} /></p>}
                {comesBack && <p className="text-xs text-muted mt-1">{t.daily.willReturn}</p>}
              </div>
              <button type="button" onClick={() => say(q.word.lemma, "en")} className="p-2 rounded-full bg-card text-primary shrink-0" aria-label={t.daily.hearAgain}><Volume2 size={20} /></button>
            </div>
            {stage === "speak" && result.heard && (
              <Button block variant="secondary" onClick={overrideCorrect} data-override>{t.daily.iWasRight}</Button>
            )}
            <Button block variant="danger" onMouseDown={keepFocus} onClick={next} disabled={saving} data-next>{saving ? t.common.loading : t.daily.next}</Button>
          </div>
        </div>
      )}
    </div>
  );
}

function ListenPrompt({ text, lang, reveal, onPlay }: { text: string; lang: "en" | "he"; reveal: boolean; onPlay: () => void }) {
  const { t } = useI18n();
  const [played, setPlayed] = useState(false);
  return (
    <div className="rounded-3xl bg-blue-bg border-2 border-blue/40 p-6 flex flex-col items-center gap-3" data-prompt>
      <button type="button" onClick={() => { setPlayed(true); onPlay(); }} data-play
        className="grid place-items-center h-24 w-24 rounded-full bg-blue text-white shadow-[0_5px_0_rgba(0,0,0,0.18)] active:translate-y-1 active:shadow-none transition-all" aria-label={t.daily.tapToHear}>
        <Volume2 size={44} />
      </button>
      <span className="text-sm font-semibold text-blue">{played ? t.daily.hearAgain : t.daily.tapToHear}</span>
      {reveal && <span className="text-2xl font-extrabold" dir={lang === "he" ? "rtl" : "ltr"} lang={lang}>{text}</span>}
    </div>
  );
}

function Options({ options, correct, lang, result, onPick }: { options: string[]; correct: string; lang: "en" | "he"; result: { ok: boolean; picked?: string } | null; onPick: (o: string) => void }) {
  return (
    <div className="grid gap-2.5">
      {options.map((o) => {
        const isCorrect = o === correct;
        const isPicked = result?.picked === o;
        const state = !result ? "idle" : isCorrect ? "correct" : isPicked ? "wrong" : "dim";
        return (
          <button key={o} type="button" onClick={() => onPick(o)} disabled={!!result} data-option={o} data-state={state}
            dir={lang === "he" ? "rtl" : "ltr"} lang={lang}
            className={cn("w-full min-h-14 rounded-2xl border-2 border-b-4 px-4 py-3 text-lg font-bold text-center transition-all active:translate-y-[2px] active:border-b-2",
              state === "idle" && "bg-card border-border hover:border-primary",
              state === "correct" && "bg-success-bg border-success-brand text-success",
              state === "wrong" && "bg-danger-bg border-danger text-danger",
              state === "dim" && "bg-card border-border opacity-50")}>
            {o}
          </button>
        );
      })}
    </div>
  );
}

/**
 * One input for the whole step: it is never disabled or re-created between questions,
 * so the phone keyboard stays open and the screen doesn't jump.
 */
function TypeAnswer({ question, lang, locked, correct, onSubmit, onNext }: { question: string; lang: "en" | "he"; locked: boolean; correct: boolean; onSubmit: (v: string) => void; onNext: () => void }) {
  const { t } = useI18n();
  const [answer, setAnswer] = useState({ question, text: "" });
  const v = answer.question === question ? answer.text : "";
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);
  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (locked) onNext(); else if (v.trim()) onSubmit(v); }}>
      <input ref={ref} value={v} onChange={(e) => { if (!locked) setAnswer({ question, text: e.target.value }); }} data-answer-input
        dir={lang === "he" ? "rtl" : "ltr"} lang={lang} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done"
        placeholder={lang === "he" ? "כתוב כאן…" : "Type here…"}
        className={cn("w-full rounded-2xl border-2 px-4 py-3 text-xl font-bold focus:border-success-brand focus:outline-none", correct ? "border-success-brand bg-success-bg text-success" : "border-border bg-card")} />
      <Button type="submit" variant="success" block disabled={locked || !v.trim()} onMouseDown={(e) => e.preventDefault()} data-check>{t.daily.check}</Button>
    </form>
  );
}

type MicState = "idle" | "listening" | "processing";
let useFallbackOnly = false; // remembered for the session once the device recognizer fails (e.g. in some home-screen apps)

function SpeakAnswer({ lang, disabled, correct, fallback, onResult, onSkip }: { lang: "en" | "he"; disabled: boolean; correct: boolean; fallback: boolean; onResult: (alts: string[]) => void; onSkip: () => void }) {
  const { t } = useI18n();
  const [state, setState] = useState<MicState>("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const [fails, setFails] = useState(0);
  const stopRef = useRef<() => void>(() => {});
  const device = deviceRecognition() && !useFallbackOnly;
  const recordOk = fallback && canRecord();
  const available = device || recordOk;

  async function viaServer() {
    setState("listening");
    const clip = recordClip(3500);
    stopRef.current = clip.stop;
    const wav = await clip.result;
    setState("processing");
    const res = await fetch("/api/speech/transcribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ audio: wav, lang }) });
    if (!res.ok) throw new Error("transcribe_failed");
    const { text } = await res.json();
    return text ? [text as string] : [];
  }

  async function start() {
    if (state === "listening") { stopRef.current(); return; }
    setMsg(null);
    try {
      let alts: string[];
      if (device) {
        setState("listening");
        try {
          const l = recognizeOnce(lang);
          stopRef.current = l.stop;
          alts = await l.result;
        } catch (e) {
          if ((e as Error).message === "mic_denied" && !recordOk) throw e;
          if (!recordOk) throw e;
          useFallbackOnly = true;
          alts = await viaServer();
        }
      } else {
        alts = await viaServer();
      }
      setState("idle");
      if (!alts.length) { setMsg(t.daily.noSpeech); setFails((f) => f + 1); return; }
      onResult(alts);
    } catch (e) {
      setState("idle");
      setFails((f) => f + 1);
      const m = (e as Error).message;
      setMsg(m === "mic_denied" || (e as Error).name === "NotAllowedError" ? t.daily.micDenied : t.common.error);
    }
  }

  if (!available) {
    return (
      <div className="flex flex-col gap-3">
        <Notice tone="warning">{t.daily.speechUnavailable}</Notice>
        <Button variant="secondary" block onClick={onSkip} disabled={disabled}>{t.daily.skipWord}</Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-3">
      <button type="button" onClick={start} disabled={disabled || state === "processing"} aria-pressed={state === "listening"} data-mic
        className={cn("grid place-items-center h-24 w-24 rounded-full text-white shadow-[0_5px_0_rgba(0,0,0,0.18)] active:translate-y-1 active:shadow-none transition-all", !correct && "disabled:opacity-50",
          correct ? "bg-success-brand" : state === "listening" ? "bg-danger animate-pulse" : "bg-teal")}>
        {correct ? <Check size={48} strokeWidth={3} /> : state === "listening" ? <Square size={36} /> : <Mic size={44} />}
      </button>
      <span className="text-sm font-semibold text-teal" aria-live="polite">{correct ? t.daily.correct : state === "listening" ? t.daily.listening : state === "processing" ? t.daily.processing : t.daily.tapMic}</span>
      {msg && <Notice tone="warning">{msg}</Notice>}
      {fails > 0 && !disabled && <Button variant="ghost" onClick={onSkip} data-skip>{t.daily.skipWord}</Button>}
    </div>
  );
}

function Finished({ streak }: { streak: number }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-5 pt-4" data-daily-done>
      <div className="hero-gradient rounded-3xl p-8 text-center flex flex-col items-center gap-3 shadow-lg">
        <PartyPopper size={56} />
        <h1 className="text-2xl font-extrabold">{t.daily.doneTitle}</h1>
        <p className="opacity-90">{t.daily.doneBody}</p>
        <p className="text-4xl font-extrabold">🔥 {streak}</p>
        <p className="text-sm opacity-90">{t.daily.streak} · {t.daily.days}</p>
      </div>
      <ButtonLink href="/reading" variant="secondary" block>{t.daily.bonusTitle}</ButtonLink>
      <ButtonLink href="/" block>{t.daily.backHome}</ButtonLink>
    </div>
  );
}
