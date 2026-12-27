"use client";

import { useEffect, useMemo, useState } from "react";
import { Volume2 } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { Badge, Button, ButtonLink, Card, EmptyState, En, Notice, ProgressBar, Spinner, cn } from "@/components/ui";
import { postOrQueue } from "@/lib/client/offline-queue";
import { newId } from "@/lib/client/use-active-time";
import { speak, type Accent } from "@/lib/client/speech";
import { sfx } from "@/lib/client/sfx";
import { Check, X } from "lucide-react";

interface ReviewCard {
  vocabulary_id: string; lemma: string; part_of_speech: string; level: string | null;
  meanings: { definition_en: string; translations_he: string[] }[]; examples: { sentence_en: string; translation_he: string | null }[];
  version: number; mode: "flashcard" | "recognition" | "production"; options?: string[];
}

function shuffle<T>(a: T[], seed: string): T[] {
  let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

export function ReviewSession({ kind, count, planItemId, accent, rate: speechRate }: { kind: "review" | "new"; count: number; planItemId: string | null; accent: Accent; rate: number }) {
  const { t, locale } = useI18n();
  const [cards, setCards] = useState<ReviewCard[] | null>(null);
  const [i, setI] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState<{ correct: boolean } | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [stats, setStats] = useState({ done: 0, correct: 0 });
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`/api/vocab/queue?kind=${kind}&n=${count}`).then((r) => r.json()).then((d) => setCards(d.cards ?? [])).catch(() => setError(true));
  }, [kind, count]);

  const card = cards?.[i];
  const options = useMemo(() => (card?.options ? shuffle(card.options, card.vocabulary_id) : []), [card]);
  const finished = cards && i >= cards.length;

  useEffect(() => {
    if (finished && planItemId && stats.done > 0) postOrQueue("/api/plan/item", { itemId: planItemId }, newId("pi"));
  }, [finished, planItemId, stats.done]);

  // A right answer moves on by itself after a short moment; a wrong one waits for "Continue".
  useEffect(() => {
    if (!result?.correct) return;
    const timer = setTimeout(next, 900);
    return () => clearTimeout(timer);
  }, [result]);

  /** Counts the answer and saves it in the background, so the next word never waits for the network. */
  function send(answer: Record<string, unknown>, correct: boolean) {
    if (!card) return;
    setStats((s) => ({ done: s.done + 1, correct: s.correct + (correct ? 1 : 0) }));
    const key = newId("r");
    void postOrQueue("/api/vocab/review", { vocabularyId: card.vocabulary_id, clientReviewId: key, expectedVersion: card.version, answer }, key);
  }

  function rate(r: 1 | 2 | 3 | 4) { send({ mode: "flashcard", rating: r }, r >= 2); next(); }
  function choose(choice: string) {
    if (picked) return;
    setPicked(choice);
    const c = card!;
    const local = c.mode === "production" ? choice.toLowerCase() === c.lemma.toLowerCase() : c.meanings.some((m) => m.translations_he.includes(choice));
    (local ? sfx.correct : sfx.wrong)();
    send(c.mode === "production" ? { mode: "production", typed: choice } : { mode: "recognition", choice }, local);
    setResult({ correct: local });
  }
  function next() { setI((x) => x + 1); setRevealed(false); setResult(null); setPicked(null); window.scrollTo({ top: 0 }); }
  const say = () => card && speak(card.lemma, { accent, rate: speechRate }).catch(() => {});

  if (error) return <Notice tone="danger">{t.common.error}</Notice>;
  if (!cards) return <div className="py-16 flex justify-center"><Spinner label={t.common.loading} /></div>;
  if (cards.length === 0) return (
    <EmptyState title={t.vocab.noDue}>
      <ButtonLink href="/practice/vocabulary/review?kind=new" variant="secondary">{t.vocab.newWords}</ButtonLink>
    </EmptyState>
  );
  if (finished) return (
    <Card className="text-center flex flex-col gap-4 mt-4">
      <h1 className="text-2xl font-bold">{t.player.sessionSummary}</h1>
      <p className="text-4xl font-bold tabular-nums">{stats.correct}/{stats.done}</p>
      <p className="text-sm text-muted">{t.vocab.masteryNote}</p>
      <ButtonLink href="/" block>{t.common.continue}</ButtonLink>
      <ButtonLink href="/practice/vocabulary" variant="secondary" block>{t.vocab.library}</ButtonLink>
    </Card>
  );

  const c = card!;
  const he = c.meanings.flatMap((m) => m.translations_he);
  const example = c.examples[0];
  const blanked = example ? example.sentence_en.replace(new RegExp(c.lemma.split(" ")[0].slice(0, Math.max(3, c.lemma.split(" ")[0].length - 2)) + "\\w*", "i"), "_____") : "";

  return (
    <div className={cn("flex flex-col gap-4 pt-1", result && "pb-56")}>
      <div className="flex items-center gap-3">
        <ProgressBar value={i / cards.length} label={t.placement.progressLabel} />
        <span className="text-sm text-muted tabular-nums">{i + 1}/{cards.length}</span>
      </div>
      <Card className="flex flex-col gap-4 min-h-72 animate-pop" key={c.vocabulary_id}>
        <div className="flex items-center gap-2">
          <Badge tone="primary">{c.mode === "production" ? t.vocab.modes.production : c.mode === "recognition" ? t.vocab.modes.recognition : t.vocab.flashcards}</Badge>
          {c.level && <Badge>{c.level}</Badge>}<span className="text-xs text-muted">{c.part_of_speech}</span>
        </div>

        <p data-instruction className="text-base font-semibold text-primary -mt-1">{t.vocab.modeInstr[c.mode]}</p>

        {c.mode !== "production" && (
          <div className="flex items-center gap-3">
            <En className="text-3xl font-bold">{c.lemma}</En>
            <button type="button" onClick={say} aria-label={t.player.listen} className="text-primary p-2"><Volume2 /></button>
          </div>
        )}
        {c.mode === "production" && (
          <div>
            <p className="text-muted text-sm">{t.vocab.promptHeEn}</p>
            <p className="text-2xl font-bold mt-1" lang="he" dir="rtl">{he.slice(0, 2).join(" / ")}</p>
            {blanked && <En block className="mt-2 text-muted">{blanked}</En>}
          </div>
        )}

        {c.options && c.options.length > 1 && c.mode !== "flashcard" ? (
          <div className="grid gap-2.5" role="radiogroup">
            {options.map((o) => {
              const isRight = c.mode === "production" ? o.toLowerCase() === c.lemma.toLowerCase() : he.includes(o);
              const isPicked = picked === o;
              return (
                <button key={o} type="button" role="radio" aria-checked={isPicked} disabled={!!picked} data-option onClick={() => choose(o)}
                  {...(c.mode === "production" ? { dir: "ltr", lang: "en" } : { lang: "he" })}
                  className={cn("min-h-14 rounded-2xl border-2 border-b-4 px-4 py-3 text-start text-[17px] font-medium transition-all select-none active:translate-y-[2px] active:border-b-2 disabled:active:translate-y-0",
                    !picked && "border-border bg-card hover:border-accent",
                    picked && isRight && "border-success-brand bg-success-bg text-success font-bold",
                    picked && isPicked && !isRight && "border-danger bg-danger-bg",
                    picked && !isPicked && !isRight && "border-border bg-card opacity-60")}>
                  <span className="flex items-center justify-between gap-2">{o}
                    {picked && isRight && <Check size={22} className="text-success shrink-0" aria-hidden />}
                    {picked && isPicked && !isRight && <X size={22} className="text-danger shrink-0" aria-hidden />}
                  </span>
                </button>
              );
            })}
          </div>
        ) : c.mode === "flashcard" && !revealed ? <Button variant="secondary" onClick={() => setRevealed(true)}>{t.vocab.showAnswer}</Button> : null}

        {revealed && (
          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <div>
              {c.meanings.map((m, k) => (
                <div key={k} className="mb-2">
                  <p className="font-semibold" lang="he" dir="rtl">{m.translations_he.join(", ")}</p>
                  <En block className="text-sm text-muted">{m.definition_en}</En>
                </div>
              ))}
            </div>
            {example && <div className="rounded-xl bg-surface p-3"><En block>{example.sentence_en}</En>{example.translation_he && locale === "he" && <p className="text-sm text-muted mt-1">{example.translation_he}</p>}</div>}
              <div>
                <p className="text-sm font-semibold mb-1">{t.vocab.howWell}</p>
                <p className="text-xs text-muted mb-2">{t.vocab.ratingHelp}</p>
                <div className="grid grid-cols-4 gap-2">
                  <Button variant="danger" onClick={() => rate(1)} className="px-2">{t.vocab.again}</Button>
                  <Button variant="secondary" onClick={() => rate(2)} className="px-2">{t.vocab.hard}</Button>
                  <Button variant="secondary" onClick={() => rate(3)} className="px-2">{t.vocab.good}</Button>
                  <Button variant="success" onClick={() => rate(4)} className="px-2">{t.vocab.easy}</Button>
                </div>
              </div>
          </div>
        )}
      </Card>

      {result && (
        <div className={cn("fixed inset-x-0 bottom-0 z-[70] max-h-dvh overflow-y-auto p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] rounded-t-3xl", result.correct ? "bg-success-bg border-t-2 border-success-brand" : "bg-danger-bg border-4 border-b-0 border-danger shadow-2xl")} data-feedback={result.correct ? "correct" : "wrong"} role="status">
          <div className="mx-auto max-w-3xl flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <span className={cn("grid place-items-center h-10 w-10 shrink-0 rounded-full text-white", result.correct ? "bg-success-brand" : "bg-danger")}>{result.correct ? <Check size={22} strokeWidth={3} /> : <X size={22} strokeWidth={3} />}</span>
              <div className="flex-1 min-w-0">
                <p className={cn("text-lg font-extrabold", result.correct ? "text-success" : "text-danger")}>{result.correct ? t.player.correct : t.vocab.wrongWillReturn}</p>
                {!result.correct && (
                  <p className="font-semibold mt-1" data-correct-answer>{t.daily.correctAnswer}{" "}
                    <span dir={c.mode === "production" ? "ltr" : "rtl"} lang={c.mode === "production" ? "en" : "he"} className="inline-block font-extrabold rounded-lg border-2 border-success-brand bg-success-bg text-success px-2 py-0.5">{c.mode === "production" ? c.lemma : he[0]}</span>
                  </p>
                )}
                <p className="text-sm mt-1"><En className="font-bold">{c.lemma}</En> · <span dir="rtl" lang="he">{he.slice(0, 2).join(" / ")}</span></p>
                {example && <En block className="text-sm text-muted">{example.sentence_en}</En>}
              </div>
              <button type="button" onClick={say} className="p-2 rounded-full bg-card text-primary shrink-0" aria-label={t.player.listen}><Volume2 size={20} /></button>
            </div>
            {!result.correct && <Button block variant="danger" onClick={next} data-next>{t.player.continue}</Button>}
          </div>
        </div>
      )}
    </div>
  );
}
