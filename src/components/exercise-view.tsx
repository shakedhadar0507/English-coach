"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp, HelpCircle, Languages, Mic, Square, Volume2, X } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { ListeningPlayer, type GlossaryEntry, type Segment } from "./listening-player";
import { Badge, Button, En, Mixed, Notice, Spinner, cn } from "./ui";
import { SpeakButton, TapText } from "./tap-text";
import { VideoClipToggle } from "./video-clip";
import { listen, speak, sttSupported, type Accent, type Recognizer } from "@/lib/client/speech";
import { h as hashAnswer } from "@/lib/client/offline-grade";
import { sfx } from "@/lib/client/sfx";

export interface GrammarInfo { slug: string; title_en: string; title_he: string; summary_en: string; summary_he: string; rules: { en: string; he: string }[]; examples: { en: string; he: string }[] }

export interface PublicExercise {
  id: string;
  type: string;
  skill: string;
  prompt: Record<string, any>;
  grammar?: GrammarInfo | null;
  pairHashes?: string[];
}

export interface ListeningData { segments: Segment[]; accent: Accent; glossary?: GlossaryEntry[] }

export type ExerciseResponse =
  | { kind: "choice"; selected: string[] }
  | { kind: "blanks"; values: string[] }
  | { kind: "text"; value: string }
  | { kind: "tokens"; order: string[] }
  | { kind: "pairs"; pairs: [string, string][]; mistakes: number }
  | { kind: "ack" };

export interface Feedback {
  verdict: "correct" | "almost" | "incorrect" | "needs_review";
  isCorrect: boolean;
  correctAnswer?: string;
  correctOptionIds?: string[];
  matched?: string;
  note?: string;
  blanks?: boolean[];
  missingWords?: string[];
  accepted?: string[];
  sample?: string;
  explanation_he?: string;
  explanation_en?: string;
  rule?: { en: string; he: string } | null;
  example?: { en: string; he: string } | null;
  grammarTitle?: { en: string; he: string } | null;
  checks?: { id: "length" | "sentences" | "targets"; ok: boolean; detail: string; target: string }[];
  queued?: boolean;
}

const CHOICE = new Set(["multiple_choice", "listening_mc", "reading_mc", "identify_error"]);
const TEXT = new Set(["correct_sentence", "rewrite", "translate_he_en", "translate_en_he", "write_sentence", "dictation", "speaking_prompt"]);
const HEB = /[֐-׿]/;

/** Deterministic shuffle so options never appear in authoring order (where the key is often first). */
function seededShuffle<T>(arr: T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function instructionKey(type: string, p: Record<string, any>): string {
  if (type === "fill_blank" && /\([^)]+\)/.test(String(p.text ?? ""))) return "fill_blank_paren";
  if (type === "multiple_choice" && p.audio) return "listen_pick";
  return type;
}

export function ExerciseView({ exercise, listening, accent, voiceRate, mode, attempt = 0, onSubmit, onSelfAssess, onContinue, stickyActions = false, allowRetry = true, allowIdk = false }: {
  exercise: PublicExercise;
  listening?: ListeningData;
  accent: Accent;
  voiceRate: number;
  mode: "lesson" | "test";
  attempt?: number;
  onSubmit: (r: ExerciseResponse) => Promise<Feedback | null>;
  onSelfAssess?: (correct: boolean, r: ExerciseResponse) => Promise<void>;
  onContinue: (retry?: boolean) => void;
  /** Shows an "I don't know" button that submits a blank answer and reveals the correct one (placement test). */
  allowIdk?: boolean;
  /** false hides "try again" after a wrong answer (placement test). */
  allowRetry?: boolean;
  /** Lesson focus mode: actions stick to the bottom of the screen. */
  stickyActions?: boolean;
}) {
  const { t, locale } = useI18n();
  const he = locale === "he";
  const p = exercise.prompt;
  const type = exercise.type;
  const [selected, setSelected] = useState<string[]>([]);
  const [blanks, setBlanks] = useState<string[]>(() => Array(Math.max(1, String(p.text ?? "").split("___").length - 1)).fill(""));
  const [text, setText] = useState("");
  const [order, setOrder] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [pairs, setPairs] = useState<[string, string][]>([]);
  const [pickL, setPickL] = useState<string | null>(null);
  const [pickR, setPickR] = useState<string | null>(null);
  const [wrongFlash, setWrongFlash] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const recRef = useRef<Recognizer | null>(null);
  const firstInput = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const fbRef = useRef<HTMLDivElement | null>(null);

  const options: { id: string; text: string }[] = useMemo(
    () => (CHOICE.has(type) && type !== "identify_error" ? seededShuffle(p.options ?? [], `${exercise.id}:${attempt}`) : p.options ?? []),
    [exercise.id, type, attempt, p.options]);
  const rightCol: { id: string; text: string }[] = useMemo(() => (type === "match_pairs" ? seededShuffle(p.right ?? [], `${exercise.id}:r:${attempt}`) : []), [exercise.id, type, attempt, p.right]);
  const tokens: string[] = p.tokens ?? [];

  useEffect(() => { if (window.matchMedia("(pointer: fine)").matches) firstInput.current?.focus({ preventScroll: true }); }, [exercise.id]);
  useEffect(() => () => recRef.current?.abort(), []);
  useEffect(() => {
    // Auto-play the audio of listen-and-pick questions and new-word cards.
    const say = type === "word_card" ? p.word : type === "multiple_choice" && p.audio ? p.audio : null;
    if (say) { const tm = setTimeout(() => speak(say, { accent, rate: voiceRate }).catch(() => {}), 250); return () => clearTimeout(tm); }
  }, [exercise.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (feedback) fbRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [feedback]);

  const response = (): ExerciseResponse | null => {
    if (CHOICE.has(type)) return selected.length ? { kind: "choice", selected } : null;
    if (type === "fill_blank") return blanks.every((b) => b.trim()) ? { kind: "blanks", values: blanks } : null;
    if (type === "reorder") return order.length === tokens.length ? { kind: "tokens", order: order.map((i) => tokens[i]) } : null;
    if (TEXT.has(type)) return text.trim() ? { kind: "text", value: text } : null;
    if (type === "match_pairs") return pairs.length === (p.left?.length ?? 0) ? { kind: "pairs", pairs, mistakes } : null;
    if (type === "repeat_aloud") return { kind: "text", value: text };
    if (type === "word_card") return { kind: "ack" };
    return null;
  };

  const idkResponse = (): ExerciseResponse | null => {
    if (CHOICE.has(type)) return { kind: "choice", selected: ["idk"] };
    if (type === "fill_blank") return { kind: "blanks", values: blanks.map(() => "-") };
    if (type === "reorder") return { kind: "tokens", order: ["-"] };
    if (TEXT.has(type)) return { kind: "text", value: "-" };
    return null;
  };

  async function submit(override?: ExerciseResponse) {
    const r = override ?? response();
    if (!r || busy) return;
    setBusy(true);
    setError(null);
    try {
      const fb = await onSubmit(r);
      if (type === "word_card") { onContinue(false); return; }
      if (mode === "lesson") {
        setFeedback(fb);
        if (fb && fb.verdict !== "needs_review") (fb.isCorrect ? sfx.correct : sfx.wrong)();
      }
    } catch {
      setError(t.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function selfAssess(correct: boolean) {
    const r = response();
    if (!r || !onSelfAssess) return;
    setBusy(true);
    try {
      await onSelfAssess(correct, r);
      (correct ? sfx.correct : sfx.wrong)();
      setFeedback((f) => (f ? { ...f, verdict: correct ? "correct" : "incorrect", isCorrect: correct } : f));
    } finally { setBusy(false); }
  }

  async function toggleRecording(autoSubmit = false) {
    if (recording) { recRef.current?.stop(); return; }
    try {
      const { recognizer, final } = listen({ accent, onInterim: setText });
      recRef.current = recognizer;
      setRecording(true);
      const finalText = await final;
      if (finalText) setText(finalText);
      if (autoSubmit && finalText) await submit({ kind: "text", value: finalText });
    } catch (e) {
      setError((e as Error).message === "mic_denied" ? t.speak.micDenied : t.player.speakingUnsupported);
    } finally {
      setRecording(false);
    }
  }

  async function tryPair(l: string | null, r: string | null) {
    if (!l || !r) return;
    const ok = (exercise.pairHashes ?? []).includes(await hashAnswer(exercise.id, `${l}=${r}`));
    setPickL(null); setPickR(null);
    if (ok) {
      sfx.tap();
      const next: [string, string][] = [...pairs, [l, r]];
      setPairs(next);
      if (next.length === (p.left?.length ?? 0)) await submit({ kind: "pairs", pairs: next, mistakes });
    } else {
      sfx.wrong();
      setMistakes((m) => m + 1);
      setWrongFlash([l, r]);
      setTimeout(() => setWrongFlash([]), 600);
    }
  }

  const locked = feedback !== null && feedback.verdict !== "needs_review";
  const showFb = mode === "lesson" && feedback;
  const instr = (t.player.instr as Record<string, string>)[instructionKey(type, p)];
  const customInstr = type === "multiple_choice" && p.instruction_he && he ? p.instruction_he : null;

  return (
    <div className={cn("flex flex-col gap-5 animate-pop", stickyActions && "pb-28")}>
      {/* Instruction: always tells the learner what to do */}
      {instr && type !== "free_writing" && (
        <p data-instruction className="text-base font-semibold text-primary">{customInstr ?? instr}</p>
      )}
      {exercise.grammar && type !== "word_card" && <GrammarChip g={exercise.grammar} />}

      {/* Prompt */}
      {type === "reading_mc" && (
        <div className="rounded-2xl bg-surface border border-border p-4">
          <div className="flex justify-end -mt-2 -me-2"><SpeakButton text={p.passage} accent={accent} rate={voiceRate} size={18} /></div>
          <En block className="leading-relaxed text-[17px]"><TapText text={p.passage} /></En>
          {he && p.passage_he && <TranslateToggle he={p.passage_he} />}
        </div>
      )}
      {(type === "listening_mc" || type === "dictation") && listening && (
        <ListeningPlayer segments={listening.segments} accent={listening.accent ?? accent} defaultRate={voiceRate} glossary={listening.glossary}
          allowTranscript={mode === "lesson" && (locked || type === "listening_mc") && feedback !== null}
          onlySegment={type === "dictation" ? p.segment : undefined} />
      )}

      {type === "word_card" && <WordCard p={p} accent={accent} rate={voiceRate} />}

      {type === "repeat_aloud" && (
        <div className="rounded-2xl bg-surface border border-border p-4 flex items-start gap-2">
          <En block className="text-xl font-semibold leading-snug flex-1"><TapText text={p.text} /></En>
          <SpeakButton text={p.text} accent={accent} rate={voiceRate} />
        </div>
      )}
      {type === "repeat_aloud" && p.he && he && <p className="text-muted -mt-3" dir="rtl">{p.he}</p>}

      <div>
        {type === "rewrite" && <p className="text-muted mb-2">{he ? p.instruction_he : p.instruction_en}</p>}
        {type === "write_sentence" && (
          <p className="text-muted mb-2">{he ? p.instruction_he : p.instruction_en}{" "}
            {p.required_words?.map((w: string) => <Badge key={w} tone="primary" className="ms-1"><En>{w}</En></Badge>)}</p>
        )}
        {type === "speaking_prompt" && (
          <div className="mb-2">
            <p className="text-lg">{he ? p.task_he : p.task_en}</p>
            {he && <En block className="text-sm text-muted mt-1"><TapText text={p.task_en} /></En>}
            {p.target_words?.length > 0 && <div className="flex flex-wrap gap-1 mt-2">{p.target_words.map((w: string) => <Badge key={w} tone="primary"><En>{w}</En></Badge>)}</div>}
          </div>
        )}
        {type === "translate_he_en" && <p className="text-xl font-semibold" dir="rtl" lang="he">{p.source}</p>}
        {type === "translate_en_he" && (
          <div className="flex items-start gap-2"><En block className="text-xl font-semibold flex-1"><TapText text={p.source} /></En><SpeakButton text={p.source} accent={accent} rate={voiceRate} /></div>
        )}
        {(type === "correct_sentence" || type === "rewrite") && (
          <div className="flex items-start gap-2"><En block className="text-xl font-semibold flex-1"><TapText text={p.sentence} /></En><SpeakButton text={p.sentence} accent={accent} rate={voiceRate} /></div>
        )}
        {type === "multiple_choice" && p.video && <div className="mb-3"><VideoClipToggle clip={p.video} /></div>}
        {type === "multiple_choice" && p.audio && (
          <div className="flex flex-col items-center gap-2 py-2">
            <button type="button" onClick={() => speak(p.audio, { accent, rate: voiceRate }).catch(() => {})} aria-label={t.player.listen}
              className="grid place-items-center h-20 w-20 rounded-full bg-primary text-on-primary shadow-md active:scale-95 transition-transform"><Volume2 size={36} /></button>
            <button type="button" onClick={() => speak(p.audio, { accent, rate: 0.65 }).catch(() => {})} className="text-sm text-primary font-medium active:opacity-60">{t.player.slower}</button>
          </div>
        )}
        {(type === "multiple_choice" || type === "listening_mc" || type === "reading_mc") && p.question && (
          <>
            {HEB.test(p.question)
              ? <p className="text-xl font-semibold leading-snug" dir="rtl">{p.question}</p>
              : <En block className="text-xl font-semibold leading-snug"><TapText text={p.question} /></En>}
            {p.question_he && he && (type === "reading_mc" ? <TranslateToggle he={p.question_he} small /> : <p className="text-muted text-sm mt-1">{p.question_he}</p>)}
          </>
        )}
      </div>

      {/* Answer input */}
      {CHOICE.has(type) && type !== "identify_error" && (
        <div role="radiogroup" className="flex flex-col gap-2.5">
          {options.map((o) => {
            const isSel = selected.includes(o.id);
            const isKey = showFb && feedback?.correctOptionIds?.includes(o.id);
            return (
              <button key={o.id} type="button" role="radio" aria-checked={isSel} disabled={locked || busy} data-option
                onClick={() => { sfx.tap(); setSelected([o.id]); }}
                className={cn("min-h-14 rounded-2xl border-2 border-b-4 px-4 py-3 text-start text-[17px] font-medium transition-all select-none",
                  "active:translate-y-[2px] active:border-b-2 disabled:active:translate-y-0",
                  !showFb && (isSel ? "border-primary bg-primary-bg text-primary" : "border-border bg-card hover:border-accent hover:bg-surface"),
                  showFb && isKey && "border-success bg-success-bg",
                  showFb && isSel && !isKey && "border-danger bg-danger-bg",
                  showFb && !isSel && !isKey && "border-border bg-card opacity-60")}
                {...(HEB.test(o.text) ? { dir: "rtl", lang: "he" } : { dir: "ltr", lang: "en" })}>
                <span className="flex items-center justify-between gap-2">{o.text}
                  {showFb && isKey && <Check size={22} className="text-success shrink-0" aria-hidden />}
                  {showFb && isSel && !isKey && <X size={22} className="text-danger shrink-0" aria-hidden />}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {type === "identify_error" && (
        <div dir="ltr" lang="en" className="flex flex-wrap gap-2 text-xl">
          {options.map((o) => {
            const isSel = selected.includes(o.id);
            const isKey = showFb && feedback?.correctOptionIds?.includes(o.id);
            return (
              <button key={o.id} type="button" data-option disabled={locked || busy} onClick={() => { sfx.tap(); setSelected([o.id]); }} aria-pressed={isSel}
                className={cn("rounded-xl border-2 border-b-4 px-3 py-2 font-medium transition-all active:translate-y-[2px] active:border-b-2",
                  !showFb && (isSel ? "border-primary bg-primary-bg text-primary" : "border-border bg-card"),
                  showFb && isKey && "border-success bg-success-bg", showFb && isSel && !isKey && "border-danger bg-danger-bg",
                  showFb && !isSel && !isKey && "border-border bg-card")}>{o.text}</button>
            );
          })}
        </div>
      )}

      {type === "fill_blank" && (
        <div dir="ltr" lang="en" className="text-xl leading-[2.6rem]">
          {String(p.text).split("___").map((part: string, i: number, arr: string[]) => (
            <span key={i}>
              <TapText text={part} />
              {i < arr.length - 1 && (
                <input data-blank ref={i === 0 ? (el) => { firstInput.current = el; } : undefined} value={blanks[i]} disabled={locked || busy}
                  onChange={(e) => setBlanks(blanks.map((b, j) => (j === i ? e.target.value : b)))}
                  onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
                  aria-label={`${t.player.typeAnswer} ${i + 1}`} autoCapitalize="off" autoCorrect="off" spellCheck={false}
                  className={cn("mx-1 inline-block w-36 rounded-lg border-b-2 bg-surface px-2 py-0.5 text-center outline-none focus:bg-primary-bg",
                    showFb && feedback?.blanks ? (feedback.blanks[i] ? "border-success bg-success-bg" : "border-danger bg-danger-bg") : "border-primary")} />
              )}
            </span>
          ))}
          {p.hint && <p className="text-base text-muted mt-1">{p.hint}</p>}
          {p.word_bank && (
            <div className="flex flex-wrap gap-2 mt-2">{p.word_bank.map((w: string) => (
              <button key={w} type="button" disabled={locked || busy} onClick={() => { const k = blanks.findIndex((b) => !b.trim()); if (k >= 0) setBlanks(blanks.map((b, j) => (j === k ? w : b))); }}
                className="rounded-xl border-2 border-b-4 border-border bg-card px-3 py-1 text-lg active:translate-y-[2px] active:border-b-2">{w}</button>
            ))}</div>
          )}
        </div>
      )}

      {type === "reorder" && (
        <div className="flex flex-col gap-3" dir="ltr" lang="en">
          <div className="min-h-16 rounded-2xl border-2 border-dashed border-border p-3 flex flex-wrap gap-2" aria-label={t.player.tapWords}>
            {order.map((ti, pos) => (
              <button key={`${ti}-${pos}`} type="button" disabled={locked || busy} onClick={() => { sfx.tap(); setOrder(order.filter((_, j) => j !== pos)); }}
                className="rounded-xl border-2 border-b-4 border-primary bg-primary-bg text-primary px-3 py-2 text-lg font-medium active:translate-y-[2px] active:border-b-2">{tokens[ti]}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {tokens.map((tok, ti) => (
              <button key={ti} type="button" data-token disabled={order.includes(ti) || locked || busy} onClick={() => { sfx.tap(); setOrder([...order, ti]); }}
                className={cn("rounded-xl border-2 border-b-4 border-border bg-card px-3 py-2 text-lg font-medium transition-all active:translate-y-[2px] active:border-b-2", order.includes(ti) && "opacity-25")}>{tok}</button>
            ))}
          </div>
          {!locked && order.length > 0 && <button type="button" onClick={() => setOrder([])} className="self-start text-sm text-primary active:opacity-60">{t.player.reset}</button>}
        </div>
      )}

      {type === "match_pairs" && (
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-2" dir="ltr">
            {(p.left as { id: string; text: string }[]).map((o) => {
              const done = pairs.some(([l]) => l === o.id);
              return (
                <button key={o.id} type="button" data-pair-left disabled={done || busy} onClick={() => { sfx.tap(); setPickL(o.id); tryPair(o.id, pickR); }}
                  className={cn("min-h-14 rounded-2xl border-2 border-b-4 px-3 py-2 text-lg font-medium transition-all active:translate-y-[2px] active:border-b-2",
                    done ? "border-success bg-success-bg text-success opacity-70" : wrongFlash.includes(o.id) ? "border-danger bg-danger-bg animate-shake" : pickL === o.id ? "border-primary bg-primary-bg text-primary" : "border-border bg-card")}
                  lang="en">{o.text}</button>
              );
            })}
          </div>
          <div className="flex flex-col gap-2" dir="rtl">
            {rightCol.map((o) => {
              const done = pairs.some(([, r]) => r === o.id);
              return (
                <button key={o.id} type="button" data-pair-right disabled={done || busy} onClick={() => { sfx.tap(); setPickR(o.id); tryPair(pickL, o.id); }}
                  className={cn("min-h-14 rounded-2xl border-2 border-b-4 px-3 py-2 text-lg font-medium transition-all active:translate-y-[2px] active:border-b-2",
                    done ? "border-success bg-success-bg text-success opacity-70" : wrongFlash.includes(o.id) ? "border-danger bg-danger-bg animate-shake" : pickR === o.id ? "border-primary bg-primary-bg text-primary" : "border-border bg-card")}
                  {...(HEB.test(o.text) ? { lang: "he" } : { lang: "en", dir: "ltr" })}>{o.text}</button>
              );
            })}
          </div>
        </div>
      )}

      {TEXT.has(type) && (
        <div className="flex flex-col gap-2">
          <textarea ref={(el) => { firstInput.current = el; }} value={text} onChange={(e) => setText(e.target.value)} disabled={locked || busy}
            dir={type === "translate_en_he" ? "rtl" : "ltr"} lang={type === "translate_en_he" ? "he" : "en"} rows={type === "speaking_prompt" ? 5 : 2}
            placeholder={type === "translate_en_he" ? t.player.typeAnswerHe : t.player.typeAnswer}
            autoCapitalize="sentences" spellCheck={type !== "dictation"}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && type !== "speaking_prompt") { e.preventDefault(); submit(); } }}
            className="w-full rounded-2xl border-2 border-border bg-card px-4 py-3 text-lg outline-none focus:border-primary" />
          {type === "speaking_prompt" && !locked && (
            sttSupported() ? (
              <Button variant={recording ? "danger" : "secondary"} onClick={() => toggleRecording()} className="self-start">
                {recording ? <><Square size={18} /> {t.player.stop}</> : <><Mic size={18} /> {t.player.record}</>}
              </Button>
            ) : <p className="text-sm text-muted">{t.player.speakingUnsupported}</p>
          )}
        </div>
      )}

      {type === "repeat_aloud" && !locked && (
        sttSupported() ? (
          <div className="flex flex-col items-center gap-3">
            <button type="button" onClick={() => toggleRecording(true)} disabled={busy} aria-label={recording ? t.player.stop : t.player.tapToSpeak}
              className={cn("grid place-items-center h-20 w-20 rounded-full shadow-md transition-transform active:scale-95", recording ? "bg-danger text-white animate-pulse" : "bg-primary text-on-primary")}>
              {recording ? <Square size={30} /> : <Mic size={34} />}
            </button>
            <p className="text-sm text-muted">{recording ? t.speak.listening : t.player.tapToSpeak}</p>
            {text && <p className="text-sm"><span className="text-muted">{t.player.heard}: </span><En>{text}</En></p>}
            {!recording && !feedback && <Button variant="ghost" disabled={busy} onClick={() => submit({ kind: "text", value: "" })} data-cant-speak>{t.player.cantSpeak}</Button>}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Notice tone="warning">{t.player.readAloudUnsupported}</Notice>
            {!feedback && <Button variant="secondary" onClick={() => submit({ kind: "text", value: "" })}>{t.player.didISay}</Button>}
          </div>
        )
      )}

      {error && <Notice tone="danger">{error}</Notice>}

      {/* Feedback */}
      {showFb && feedback && <div ref={fbRef}><FeedbackPanel fb={feedback} type={type} speakText={answerSpeech(type, p, feedback)} accent={accent} rate={voiceRate} onSelfAssess={onSelfAssess ? selfAssess : undefined} busy={busy} /></div>}

      {/* Actions */}
      {type !== "match_pairs" || feedback ? (
        <div className={cn(stickyActions
          ? "fixed bottom-0 inset-x-0 z-30 border-t border-border bg-card/95 backdrop-blur px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:ps-64"
          : "sticky bottom-20 md:bottom-4 z-10 pt-2")}>
          <div className={cn(stickyActions && "mx-auto max-w-3xl")}>
            {type === "word_card" ? (
              <Button block onClick={() => submit()} disabled={busy}>{busy ? <Spinner label={t.common.loading} /> : t.player.gotIt}</Button>
            ) : type === "repeat_aloud" && !feedback ? null
              : !feedback || mode === "test" ? (
              <div className="flex flex-col gap-2">
                <Button block onClick={() => submit()} disabled={!response() || busy}>{busy ? <Spinner label={t.common.loading} /> : t.player.check}</Button>
                {allowIdk && !feedback && idkResponse() && <Button variant="ghost" block disabled={busy} onClick={() => submit(idkResponse()!)} data-idk>{t.player.idk}</Button>}
              </div>
            ) : feedback.verdict === "needs_review" ? null : (
              <div className="flex gap-2">
                {!feedback.isCorrect && allowRetry && (
                  <Button variant="secondary" onClick={() => onContinue(true)} className="flex-1">{type === "repeat_aloud" ? t.player.tryAgainSpeak : t.player.tryAgain}</Button>
                )}
                <Button variant={feedback.isCorrect ? "success" : "primary"} onClick={() => onContinue(false)} className="flex-1" data-continue>{t.player.continue}</Button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function WordCard({ p, accent, rate }: { p: Record<string, any>; accent: Accent; rate: number }) {
  const { t, locale } = useI18n();
  return (
    <div className="rounded-3xl border-2 border-primary/30 bg-card p-5 flex flex-col gap-3 shadow-sm">
      <Badge tone="primary" className="self-start">{t.player.newWord}</Badge>
      <div className="flex items-center gap-2" dir="ltr">
        <span lang="en" className="text-4xl font-extrabold tracking-tight">{p.word}</span>
        <SpeakButton text={p.word} accent={accent} rate={rate} size={26} />
      </div>
      <div className="flex items-center gap-2 text-sm text-muted" dir="ltr">
        <span>{p.pos}</span>{p.ipa && <span>/{p.ipa}/</span>}
      </div>
      <p className="text-2xl font-bold text-primary" dir="rtl" lang="he">{(p.he as string[]).join(" · ")}</p>
      {p.note_he && locale === "he" && <p className="text-sm text-muted">{p.note_he}</p>}
      <div className="rounded-2xl bg-surface p-3 flex items-start gap-2">
        <div className="flex-1">
          <En block className="font-medium"><TapText text={p.example_en} /></En>
          {p.example_he && <p className="text-sm text-muted mt-1" dir="rtl">{p.example_he}</p>}
        </div>
        <SpeakButton text={p.example_en} accent={accent} rate={rate} size={18} />
      </div>
    </div>
  );
}

/** Hidden-by-default Hebrew translation, so the learner tries the English first. */
function TranslateToggle({ he, small = false }: { he: string; small?: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2" dir="rtl">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} data-translate
        className="inline-flex items-center gap-1 rounded-full bg-primary-bg px-3 py-1 text-sm font-semibold text-primary active:scale-95 transition-transform">
        <Languages size={15} aria-hidden /> {open ? t.player.hideTranslation : t.player.showTranslation}
      </button>
      {open && <p lang="he" className={cn("mt-2 leading-relaxed animate-pop", small ? "text-sm text-muted" : "text-base")}><Mixed text={he} /></p>}
    </div>
  );
}

function GrammarChip({ g }: { g: GrammarInfo }) {
  const { t, locale } = useI18n();
  const he = locale === "he";
  const [open, setOpen] = useState(false);
  return (
    <div className="-mt-3">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="flex max-w-full items-center gap-1.5 rounded-full bg-primary-bg px-3 py-1.5 text-sm font-medium text-primary active:scale-95 transition-transform">
        <HelpCircle size={15} className="shrink-0" aria-hidden />
        <span className="truncate">{he ? g.title_he : g.title_en}</span>
        <span className="shrink-0 whitespace-nowrap text-muted">· {open ? t.player.hideExplanation : t.player.whatIsThis}</span>
        {open ? <ChevronUp size={14} className="shrink-0" /> : <ChevronDown size={14} className="shrink-0" />}
      </button>
      {open && (
        <div className="mt-2 rounded-2xl border border-border bg-card p-4 flex flex-col gap-2 text-sm leading-relaxed animate-pop">
          <p>{he ? <Mixed text={g.summary_he} /> : g.summary_en}</p>
          {g.rules.slice(0, 3).map((r, i) => <p key={i} className="rounded-xl bg-surface p-2">{he ? <Mixed text={r.he} /> : r.en}</p>)}
          {g.examples.slice(0, 2).map((e, i) => <div key={i}><En block className="font-medium">{e.en}</En>{he && <p className="text-muted">{e.he}</p>}</div>)}
        </div>
      )}
    </div>
  );
}

/** The full English sentence with the correct answer in place, for the "hear it" button. null when there is nothing English to say. */
function answerSpeech(type: string, p: Record<string, any>, fb: Feedback): string | null {
  const ans = fb.correctAnswer?.trim();
  if (!ans || HEB.test(ans) || ["match_pairs", "word_card", "translate_en_he", "identify_error", "repeat_aloud"].includes(type)) return null;
  if (type === "fill_blank" && typeof p.text === "string") {
    const vals = ans.split(" | ");
    let i = 0;
    return p.text.replace(/___/g, () => vals[i++] ?? "");
  }
  if (CHOICE.has(type) && typeof p.question === "string" && p.question.includes("___") && !ans.includes(",")) return p.question.replace("___", ans);
  return ans;
}

function FeedbackPanel({ fb, type, speakText, accent, rate, onSelfAssess, busy }: { fb: Feedback; type: string; speakText: string | null; accent: Accent; rate: number; onSelfAssess?: (c: boolean) => void; busy: boolean }) {
  const { t, locale } = useI18n();
  const tone = fb.verdict === "correct" ? "success" : fb.verdict === "almost" ? "warning" : fb.verdict === "needs_review" ? "primary" : "danger";
  const title = fb.verdict === "correct" ? t.player.correct : fb.verdict === "almost" ? (type === "repeat_aloud" ? t.player.keepGoing : t.player.almost) : fb.verdict === "needs_review" ? t.player.needsReview : t.player.incorrect;
  const expl = locale === "he" ? fb.explanation_he : fb.explanation_en;
  const models = fb.accepted?.length ? fb.accepted : fb.sample ? [fb.sample] : fb.correctAnswer ? [fb.correctAnswer] : [];
  return (
    <div role="status" aria-live="polite" data-feedback={fb.verdict} className={cn("rounded-2xl p-4 flex flex-col gap-3 border-2",
      tone === "success" && "bg-success-bg border-success", tone === "warning" && "bg-warning-bg border-warning", tone === "danger" && "bg-danger-bg border-danger", tone === "primary" && "bg-primary-bg border-primary/40")}>
      <p className={cn("font-extrabold text-xl flex items-center gap-2", tone === "success" && "text-success", tone === "danger" && "text-danger")}>
        {fb.isCorrect ? <Check aria-hidden /> : fb.verdict === "incorrect" ? <X aria-hidden /> : null}{title}
      </p>
      {fb.note === "alternative" && fb.matched && <p className="text-sm">{t.player.acceptedAlso}: <En>{fb.matched}</En></p>}
      {fb.missingWords?.length && type !== "speaking_prompt" ? <p className="text-sm">{type === "repeat_aloud" ? t.player.notHeard : t.player.missingWords}: <En>{fb.missingWords.join(", ")}</En></p> : null}
      {!fb.isCorrect && fb.correctAnswer && fb.verdict !== "needs_review" && (
        <div><p className="text-sm text-muted">{t.player.correctAnswer}</p>
          <div className="flex items-start gap-1"><En block className="font-semibold text-lg flex-1">{speakText ?? fb.correctAnswer}</En>
            {speakText && <SpeakButton text={speakText} accent={accent} rate={rate} className="bg-card shadow-sm" />}</div>
        </div>
      )}
      {fb.isCorrect && speakText && fb.verdict !== "needs_review" && (
        <button type="button" onClick={() => speak(speakText, { accent, rate }).catch(() => {})} data-hear-answer
          className="self-start inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-sm font-semibold text-primary shadow-sm active:scale-95 transition-transform">
          <Volume2 size={18} aria-hidden /> {t.player.hearAnswer}
        </button>
      )}
      {fb.checks && (
        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-semibold">{t.player.checksTitle}</p>
          {fb.checks.map((c) => (
            <p key={c.id} className="text-sm flex items-center gap-2">
              {c.ok ? <Check size={16} className="text-success" /> : <X size={16} className="text-danger" />}
              {t.player.checks[c.id]}: <span dir="ltr">{c.id === "targets" ? (c.ok ? c.target : c.detail) : `${c.detail} / ${c.target}`}</span>
            </p>
          ))}
        </div>
      )}
      {fb.verdict === "needs_review" && (
        <>
          <p className="text-sm">{fb.checks ? t.player.checksSelf : t.player.selfCheckTitle}</p>
          {models.slice(0, 3).map((a) => <En key={a} block className="font-semibold">{type === "translate_en_he" ? <span dir="rtl" lang="he">{a}</span> : a}</En>)}
          {onSelfAssess && (
            <div className="flex gap-2">
              <Button variant="success" disabled={busy} onClick={() => onSelfAssess(true)} className="flex-1">{t.player.selfCorrect}</Button>
              <Button variant="secondary" disabled={busy} onClick={() => onSelfAssess(false)} className="flex-1">{t.player.selfWrong}</Button>
            </div>
          )}
        </>
      )}
      {fb.sample && fb.verdict !== "needs_review" && <div><p className="text-sm text-muted">{t.player.sample}</p><En block>{fb.sample}</En></div>}
      {expl && <div><p className="text-sm font-semibold">{t.player.why}</p><p className="leading-relaxed"><Mixed text={expl} /></p></div>}
      {fb.rule && <div><p className="text-sm font-semibold">{t.player.rule}{fb.grammarTitle ? ` · ${locale === "he" ? fb.grammarTitle.he : fb.grammarTitle.en}` : ""}</p><p>{locale === "he" ? <Mixed text={fb.rule.he} /> : fb.rule.en}</p></div>}
      {fb.example && <div><p className="text-sm font-semibold">{t.player.anotherExample}</p><En block className="font-medium">{fb.example.en}</En>{locale === "he" && <p className="text-sm text-muted">{fb.example.he}</p>}</div>}
      {fb.queued && <p className="text-xs text-muted">{t.common.offline}</p>}
    </div>
  );
}
