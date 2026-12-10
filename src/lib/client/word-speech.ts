"use client";

/**
 * Single-word speech recognition for the daily practice.
 * 1) The device's own recognition (on iPhone this is Siri dictation: free, English and Hebrew).
 * 2) If that is missing or fails, a short recording is sent to the server, which asks Gemini (free tier).
 */

type SR = {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function SRCtor(): (new () => SR) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const deviceRecognition = () => SRCtor() !== null;
export const canRecord = () => typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";

export interface Listening { stop(): void; result: Promise<string[]> }

/** Listens once with the device recognizer; resolves with up to five alternatives (may be empty). */
export function recognizeOnce(lang: "en" | "he", maxMs = 7000): Listening {
  const Ctor = SRCtor();
  if (!Ctor) throw new Error("stt_unsupported");
  const rec = new Ctor();
  rec.lang = lang === "he" ? "he-IL" : "en-US";
  rec.continuous = false;
  // Interim results are kept as a fallback: iPhone sometimes ends a short word without a final result.
  rec.interimResults = true;
  rec.maxAlternatives = 5;
  let alts: string[] = [];
  let interim: string[] = [];
  const result = new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(() => rec.stop(), maxMs);
    rec.onresult = (e) => {
      const finals: string[] = [], partial: string[] = [];
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        for (let j = 0; j < r.length; j++) (r.isFinal ? finals : partial).push(r[j].transcript);
      }
      if (finals.length) alts = finals;
      if (partial.length) interim = partial;
    };
    rec.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      clearTimeout(timer);
      reject(new Error(e.error === "not-allowed" || e.error === "service-not-allowed" ? "mic_denied" : e.error));
    };
    rec.onend = () => { clearTimeout(timer); resolve([...new Set([...alts, ...interim].map((t) => t.trim()).filter(Boolean))]); };
  });
  rec.start();
  return { stop: () => rec.stop(), result };
}

/** Records up to maxMs from the microphone and returns a 16 kHz mono WAV as base64. */
export function recordClip(maxMs = 3500): { stop(): void; result: Promise<string> } {
  let stopFn = () => {};
  const result = (async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    const stopped = new Promise<void>((r) => { rec.onstop = () => r(); });
    rec.start();
    const timer = setTimeout(() => rec.state !== "inactive" && rec.stop(), maxMs);
    stopFn = () => { clearTimeout(timer); if (rec.state !== "inactive") rec.stop(); };
    await stopped;
    stream.getTracks().forEach((t) => t.stop());
    const buf = await new Blob(chunks, { type: rec.mimeType }).arrayBuffer();
    return toWavBase64(buf);
  })();
  return { stop: () => stopFn(), result };
}

async function toWavBase64(encoded: ArrayBuffer): Promise<string> {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  const decoded = await ctx.decodeAudioData(encoded);
  await ctx.close();
  const rate = 16000;
  const off = new OfflineAudioContext(1, Math.ceil(decoded.duration * rate), rate);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start();
  const pcm = (await off.startRendering()).getChannelData(0);
  const view = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const str = (o: number, s: string) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  str(0, "RIFF"); view.setUint32(4, 36 + pcm.length * 2, true); str(8, "WAVE"); str(12, "fmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  str(36, "data"); view.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 0x7fff, true);
  const bytes = new Uint8Array(view.buffer);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
