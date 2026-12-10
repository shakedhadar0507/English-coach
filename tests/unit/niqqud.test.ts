import { describe, expect, it } from "vitest";
import { stripNiqqud, validVoweled } from "@/lib/learning/niqqud";

describe("niqqud", () => {
  it("strips vowel marks", () => { expect(stripNiqqud("\u05D7\u05B7\u05E1\u05B0\u05DB\u05B8\u05DF")).toBe("\u05D7\u05E1\u05DB\u05DF"); });
  it("accepts a vocalized form with the same letters", () => { expect(validVoweled("\u05D7\u05E1\u05DB\u05DF", "\u05D7\u05B7\u05E1\u05B0\u05DB\u05B8\u05DF")).toBe(true); });
  it("rejects changed letters, no marks, or non-strings", () => {
    expect(validVoweled("\u05D7\u05E1\u05DB\u05DF", "\u05D7\u05B7\u05E1\u05B0\u05DB\u05B8\u05DF\u05D9")).toBe(false);
    expect(validVoweled("\u05D7\u05E1\u05DB\u05DF", "\u05D7\u05E1\u05DB\u05DF")).toBe(false);
    expect(validVoweled("\u05D7\u05E1\u05DB\u05DF", 5)).toBe(false);
  });
});
