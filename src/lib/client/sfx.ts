"use client";

/** Short feedback tones (no audio files). Muted state persists per device. */
let ctx: AudioContext | null = null;
const KEY = "ec:sound";

export function soundOn(): boolean {
  try { return localStorage.getItem(KEY) !== "off"; } catch { return true; }
}
export function setSoundOn(on: boolean) {
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* ignore */ }
}

function tone(freqs: number[], dur = 0.11, type: OscillatorType = "sine", gain = 0.06) {
  if (!soundOn()) return;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    let t = ctx.currentTime;
    for (const f of freqs) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
      t += dur * 0.9;
    }
  } catch { /* ignore */ }
}

export const sfx = {
  correct: () => tone([660, 880], 0.12, "sine", 0.07),
  wrong: () => tone([220, 180], 0.16, "triangle", 0.06),
  tap: () => tone([520], 0.05, "sine", 0.03),
  done: () => tone([523, 659, 784, 1047], 0.13, "sine", 0.07),
};
