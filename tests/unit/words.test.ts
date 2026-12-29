import { describe, expect, it } from "vitest";
import { phraseAt, splitSentences, wordSpans } from "@/lib/learning/words";
import { READINGS } from "../../content/topics/readings";

describe("words of a sentence", () => {
  it("numbers words the same way everywhere, keeping contractions and numbers whole", () => {
    const s = "We don’t need a 20-year loan, right?";
    expect(wordSpans(s).map((w) => s.slice(w.start, w.end))).toEqual(["We", "don’t", "need", "a", "20-year", "loan", "right"]);
    expect(phraseAt(s, 4, 5)).toBe("20-year loan");
    expect(phraseAt(s, 5, 9)).toBe("");
  });
  it("most readings match their Hebrew sentence by sentence", () => {
    const same = READINGS.filter((r) => splitSentences(r.text).length === splitSentences(r.text_he).length);
    expect(same.length).toBeGreaterThan(READINGS.length / 2);
  });
});
