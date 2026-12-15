"use client";

/**
 * Browser speech services (free, on-device or OS-provided):
 * - Text-to-speech via speechSynthesis
 * - Speech-to-text via SpeechRecognition (Chrome, Edge, Safari 14.1+)
 * Availability and voice quality depend on the device and browser.
 */

export type Accent = "american" | "british" | "australian";
const LANG: Record<Accent, string> = { american: "en-US", british: "en-GB", australian: "en-AU" };

export function ttsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

let voicesPromise: Promise<SpeechSynthesisVoice[]> | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!ttsSupported()) return Promise.resolve([]);
  if (voicesPromise) return voicesPromise;
  voicesPromise = new Promise((resolve) => {
    const have = speechSynthesis.getVoices();
    if (have.length) { cachedVoices = have; return resolve(have); }
    const done = () => { cachedVoices = speechSynthesis.getVoices(); resolve(cachedVoices); };
    speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1500);
  });
  return voicesPromise;
}

// Warm the voice list as soon as the app loads, so a tap can speak immediately.
if (ttsSupported()) {
  loadVoices();
  speechSynthesis.addEventListener?.("voiceschanged", () => { cachedVoices = speechSynthesis.getVoices(); });
}

const QUALITY = /(Premium|Enhanced|Neural|Natural|Online)/i;
const PREFERRED = /(Samantha|Ava|Allison|Google US English|Microsoft Aria|Microsoft Jenny|Daniel|Google UK English|Serena|Karen|Microsoft Libby|Natasha)/i;

function chooseVoice(voices: SpeechSynthesisVoice[], accent: Accent, speakerIndex: number): SpeechSynthesisVoice | null {
  const en = voices.filter((v) => v.lang?.toLowerCase().startsWith("en"));
  if (!en.length) return null;
  const lang = LANG[accent].toLowerCase();
  const exact = en.filter((v) => v.lang.toLowerCase().replace("_", "-") === lang);
  // Higher-quality voices first: the "Premium"/"Enhanced"/neural ones sound much less robotic than the compact defaults.
  const rank = (v: SpeechSynthesisVoice) => (QUALITY.test(v.name) ? 4 : 0) + (PREFERRED.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0);
  const pool = (exact.length ? exact : en).sort((a, b) => rank(b) - rank(a));
  return pool[speakerIndex % pool.length] ?? pool[0];
}

export async function pickVoice(accent: Accent, speakerIndex = 0): Promise<SpeechSynthesisVoice | null> {
  return chooseVoice(await loadVoices(), accent, speakerIndex);
}

export interface SpeakOptions { accent: Accent; rate?: number; speakerIndex?: number; signal?: AbortSignal; lang?: "en" | "he" }

const HE = /(Carmit|Hebrew|עברית)/i;
function chooseHebrewVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const he = voices.filter((v) => /^(he|iw)/i.test(v.lang ?? ""));
  return he.sort((a, b) => Number(HE.test(b.name)) - Number(HE.test(a.name)) || Number(b.localService) - Number(a.localService))[0] ?? null;
}

/**
 * Speaks text; resolves when finished (or cancelled). Rejects if TTS is unavailable.
 * Everything up to speechSynthesis.speak() runs synchronously: iPhone Safari only
 * allows speech that starts inside the tap itself, and silently drops it otherwise.
 */
export function speak(text: string, opts: SpeakOptions): Promise<void> {
  if (!ttsSupported()) return Promise.reject(new Error("tts_unsupported"));
  if (!cachedVoices.length) cachedVoices = speechSynthesis.getVoices();
  const hebrew = opts.lang === "he";
  const voice = hebrew ? chooseHebrewVoice(cachedVoices) : chooseVoice(cachedVoices, opts.accent, opts.speakerIndex ?? 0);
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? (hebrew ? "he-IL" : LANG[opts.accent]); // without a voice object, the OS picks its default for the language
  u.rate = opts.rate ?? 1;
  const done = new Promise<void>((resolve, reject) => {
    u.onend = () => resolve();
    u.onerror = (e) => (e.error === "interrupted" || e.error === "canceled" ? resolve() : reject(new Error(e.error)));
  });
  opts.signal?.addEventListener("abort", () => speechSynthesis.cancel(), { once: true });
  // Clear anything stuck in the queue (on iPhone an auto-play outside a tap can block later speech).
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
  if (speechSynthesis.paused) speechSynthesis.resume();
  speechSynthesis.speak(u);
  return done;
}

/** Splits a passage into sentences, so it can be read with natural pauses and shown sentence by sentence. */
export function splitSentences(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) ?? [text]).map((x) => x.trim()).filter(Boolean);
}

/**
 * Reads a passage one sentence at a time (short pauses between sentences sound far less robotic than one long
 * utterance, and iPhone sometimes cuts long utterances off). All utterances are queued synchronously inside the tap.
 */
export function speakSentences(sentences: string[], opts: SpeakOptions & { onSentence?: (i: number) => void }): Promise<void> {
  if (!ttsSupported()) return Promise.reject(new Error("tts_unsupported"));
  if (!cachedVoices.length) cachedVoices = speechSynthesis.getVoices();
  const voice = chooseVoice(cachedVoices, opts.accent, opts.speakerIndex ?? 0);
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
  if (speechSynthesis.paused) speechSynthesis.resume();
  const done = sentences.map((text, i) => {
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? LANG[opts.accent];
    u.rate = opts.rate ?? 1;
    const p = new Promise<void>((resolve) => {
      u.onstart = () => opts.onSentence?.(i);
      u.onend = () => resolve();
      u.onerror = () => resolve();
    });
    speechSynthesis.speak(u);
    return p;
  });
  opts.signal?.addEventListener("abort", () => speechSynthesis.cancel(), { once: true });
  return Promise.all(done).then(() => undefined);
}

export function stopSpeaking() {
  if (ttsSupported()) speechSynthesis.cancel();
}

// ---------------- Speech recognition ----------------
type SR = {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string; confidence: number } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function SRCtor(): (new () => SR) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function sttSupported(): boolean {
  return SRCtor() !== null;
}

export interface Recognizer { stop(): void; abort(): void }

/**
 * Starts listening. Calls onInterim with partial text and resolves `final`
 * with the full transcript when the user stops speaking or stop() is called.
 */
export function listen(opts: { accent: Accent; onInterim?: (t: string) => void; continuous?: boolean }): { recognizer: Recognizer; final: Promise<string> } {
  const Ctor = SRCtor();
  if (!Ctor) throw new Error("stt_unsupported");
  const rec = new Ctor();
  rec.lang = LANG[opts.accent];
  rec.continuous = opts.continuous ?? true;
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  let finalText = "";
  const final = new Promise<string>((resolve, reject) => {
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript + " ";
        else interim += r[0].transcript;
      }
      opts.onInterim?.((finalText + interim).trim());
    };
    rec.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      reject(new Error(e.error === "not-allowed" || e.error === "service-not-allowed" ? "mic_denied" : e.error));
    };
    rec.onend = () => resolve(finalText.trim());
  });
  rec.start();
  return { recognizer: { stop: () => rec.stop(), abort: () => rec.abort() }, final };
}
