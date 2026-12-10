import { describe, expect, it } from "vitest";
import { gradeSpoken, gradeTyped } from "@/lib/learning/daily-grade";
import { parseTopicWords, TOPICS } from "../../content/topics";

describe("typed answers (exact, forgiving only on case, spacing and niqqud)", () => {
  it("English", () => {
    expect(gradeTyped(" Revenue ", ["revenue"], "en")).toBe(true);
    expect(gradeTyped("to negotiate", ["negotiate"], "en")).toBe(true);
    expect(gradeTyped("revenu", ["revenue"], "en")).toBe(false);
    expect(gradeTyped("", ["revenue"], "en")).toBe(false);
  });
  it("Hebrew, any accepted rendering, notes in parentheses ignored", () => {
    expect(gradeTyped("הכנסות", ["הכנסות"], "he")).toBe(true);
    expect(gradeTyped("להוציא", ["להוציא (כסף)"], "he")).toBe(true);
    expect(gradeTyped("משכנתה", ["משכנתא"], "he")).toBe(false);
    expect(gradeTyped("לגייס", ["לגייס", "להעסיק"], "he")).toBe(true);
  });
});

describe("spoken answers", () => {
  it("accepts extra words and one misheard letter in longer English words", () => {
    expect(gradeSpoken(["the market"], ["market"], "en")).toBe(true);
    expect(gradeSpoken(["revenu"], ["revenue"], "en")).toBe(true);
    expect(gradeSpoken(["profit"], ["revenue"], "en")).toBe(false);
    expect(gradeSpoken(["", "investor"], ["investor"], "en")).toBe(true);
  });
  it("Hebrew", () => {
    expect(gradeSpoken(["משקיע"], ["משקיע", "משקיעה"], "he")).toBe(true);
    expect(gradeSpoken(["שוק ההון"], ["שוק ההון/הבורסה".split("/")[0]], "he")).toBe(true);
    expect(gradeSpoken(["בנק"], ["משקיע"], "he")).toBe(false);
  });
});

describe("topic word lists", () => {
  it("every topic has at least 150 distinct words", () => {
    const words = parseTopicWords();
    for (const t of TOPICS) {
      const keys = new Set(words.filter((w) => w.topic === t.slug).map((w) => `${w.lemma.toLowerCase()}|${w.pos}`));
      expect(keys.size, t.slug).toBeGreaterThanOrEqual(150);
    }
  });
});

describe("spoken answers are graded on intelligibility", () => {
  it("ignores invisible direction marks and punctuation from dictation", () => {
    expect(gradeSpoken(["‏בועה‏."], ["בועה"], "he")).toBe(true);
    expect(gradeSpoken(["בועה!"], ["בועה"], "he")).toBe(true);
  });
  it("accepts Hebrew spellings that sound the same", () => {
    expect(gradeSpoken(["משכנתה"], ["משכנתא"], "he")).toBe(true);
    expect(gradeSpoken(["חסכן"], ["חסכן"], "he")).toBe(true);
    expect(gradeSpoken(["תשואה"], ["תשואה"], "he")).toBe(true);
    expect(gradeSpoken(["טשואה"], ["תשואה"], "he")).toBe(true);
    expect(gradeSpoken(["אני חושב שזה בועה"], ["בועה"], "he")).toBe(true);
    expect(gradeSpoken(["שולחן"], ["בועה"], "he")).toBe(false);
  });
  it("accepts English that sounds the same, rejects a different word", () => {
    expect(gradeSpoken(["I think it's bubble"], ["bubble"], "en")).toBe(true);
    expect(gradeSpoken(["bubbles"], ["bubble"], "en")).toBe(true);
    expect(gradeSpoken(["fone"], ["phone"], "en")).toBe(true);
    expect(gradeSpoken(["trouble"], ["bubble"], "en")).toBe(false);
    expect(gradeSpoken(["cat"], ["bat"], "en")).toBe(false);
  });
});
