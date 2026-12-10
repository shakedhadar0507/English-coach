const MARKS = /[\u0591-\u05C7]/g;
const HAS_MARK = /[\u0591-\u05C7]/;

export const stripNiqqud = (s: string) => s.replace(MARKS, "");

/** A vocalized form is used only if removing its marks gives back exactly the original word. */
export function validVoweled(term: string, voweled: unknown): voweled is string {
  return typeof voweled === "string" && voweled !== term && stripNiqqud(voweled).trim() === term && HAS_MARK.test(voweled);
}
