export interface WordSpan { start: number; end: number }

const WORD = /[A-Za-z0-9]+(?:['’.,-][A-Za-z0-9]+)*/g;

/** Where each word of an English sentence starts and ends. The screen and the server must agree on the numbering. */
export function wordSpans(sentence: string): WordSpan[] {
  return [...sentence.matchAll(WORD)].map((m) => ({ start: m.index, end: m.index + m[0].length }));
}

/** The text from word `from` to word `to`, as written in the sentence. */
export function phraseAt(sentence: string, from: number, to: number): string {
  const spans = wordSpans(sentence);
  return spans[from] && spans[to] ? sentence.slice(spans[from].start, spans[to].end) : "";
}

export function splitSentences(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) ?? [text]).map((x) => x.trim()).filter(Boolean);
}
