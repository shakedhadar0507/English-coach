/**
 * Built-in Hebrew meanings for the most frequent English function words and basic verbs.
 * These are rarely in the course vocabulary, but learners tap them constantly, so the
 * lookup must answer them instantly and without any network call.
 */
export const COMMON_WORDS: Record<string, string[]> = {
  // pronouns and determiners
  i: ["אני"], me: ["אותי", "לי"], my: ["שלי"], mine: ["שלי"], myself: ["בעצמי"],
  you: ["אתה", "את", "אתם"], your: ["שלך", "שלכם"], yours: ["שלך"], yourself: ["בעצמך"],
  he: ["הוא"], him: ["אותו", "לו"], his: ["שלו"], himself: ["בעצמו"],
  she: ["היא"], her: ["אותה", "שלה"], hers: ["שלה"], herself: ["בעצמה"],
  it: ["זה", "הוא", "היא"], its: ["שלו", "שלה"], itself: ["בעצמו"],
  we: ["אנחנו"], us: ["אותנו", "לנו"], our: ["שלנו"], ours: ["שלנו"], ourselves: ["בעצמנו"],
  they: ["הם", "הן"], them: ["אותם", "להם"], their: ["שלהם"], theirs: ["שלהם"], themselves: ["בעצמם"],
  this: ["זה", "זאת"], that: ["ההוא", "ש־"], these: ["אלה"], those: ["ההם"],
  a: ["אחד, כלשהו (לפני שם עצם)"], an: ["אחד, כלשהו (לפני צליל תנועה)"], the: ["ה־ (הידיעה)"],
  some: ["כמה", "קצת"], any: ["כלשהו", "בכלל"], every: ["כל"], each: ["כל אחד"], all: ["כל", "כולם"],
  no: ["לא", "אין"], not: ["לא"], none: ["אף אחד"], both: ["שניהם"], either: ["אחד מהשניים"], neither: ["אף אחד מהשניים"],
  other: ["אחר"], another: ["עוד אחד", "אחר"], such: ["כזה"], own: ["של עצמו"], same: ["אותו דבר"],
  much: ["הרבה"], many: ["הרבה"], more: ["יותר"], most: ["הכי", "רוב"], less: ["פחות"], few: ["מעט"], little: ["קטן", "מעט"],
  someone: ["מישהו"], something: ["משהו"], somewhere: ["איפשהו"], anyone: ["מישהו", "אף אחד"], anything: ["משהו", "שום דבר"],
  everyone: ["כולם"], everything: ["הכול"], nothing: ["כלום"], nobody: ["אף אחד"], everybody: ["כולם"], somebody: ["מישהו"],
  // question words
  what: ["מה"], who: ["מי"], whom: ["את מי"], whose: ["של מי"], which: ["איזה", "אשר"], where: ["איפה"],
  when: ["מתי", "כאשר"], why: ["למה"], how: ["איך"],
  // be / have / do / modals
  be: ["להיות"], am: ["אני (הווה של להיות)"], is: ["הוא, היא (הווה של להיות)"], are: ["אתם, הם (הווה של להיות)"],
  was: ["היה", "הייתה"], were: ["היו"], been: ["היה (צורה שלישית)"], being: ["להיות (בצורת ing)"],
  have: ["יש לי", "לעשות (פועל עזר)"], has: ["יש לו", "יש לה"], had: ["היה לו"],
  do: ["לעשות"], does: ["עושה"], did: ["עשה"], done: ["נעשה"],
  will: ["(עתיד)", "ירצה"], would: ["היה (תנאי)"], can: ["יכול"], could: ["יכול היה"], may: ["ייתכן", "מותר"],
  might: ["אולי"], must: ["חייב"], should: ["צריך", "כדאי"], shall: ["(עתיד, רשמי)"],
  // conjunctions and connectors
  and: ["ו־"], or: ["או"], but: ["אבל"], so: ["אז", "כל כך"], because: ["כי", "מפני ש"], if: ["אם"], than: ["מאשר"],
  then: ["אז", "אחר כך"], also: ["גם"], too: ["גם", "יותר מדי"], very: ["מאוד"], just: ["רק", "בדיוק"], only: ["רק"],
  still: ["עדיין"], already: ["כבר"], yet: ["עדיין", "כבר (בשאלה)"], again: ["שוב"], always: ["תמיד"], never: ["אף פעם"],
  often: ["לעיתים קרובות"], sometimes: ["לפעמים"], usually: ["בדרך כלל"], really: ["באמת"], maybe: ["אולי"],
  here: ["כאן"], there: ["שם"], now: ["עכשיו"], today: ["היום"], tomorrow: ["מחר"], yesterday: ["אתמול"],
  yes: ["כן"], please: ["בבקשה"], thanks: ["תודה"], thank: ["להודות"], sorry: ["סליחה", "מצטער"],
  // prepositions
  in: ["ב־", "בתוך"], on: ["על", "ב־ (יום)"], at: ["ב־", "אצל"], to: ["אל", "ל־"], from: ["מ־"], of: ["של"],
  for: ["בשביל", "במשך"], with: ["עם"], without: ["בלי"], about: ["על", "בערך"], by: ["על ידי", "ליד"],
  into: ["לתוך"], onto: ["אל על"], over: ["מעל"], under: ["מתחת"], after: ["אחרי"], before: ["לפני"],
  during: ["במהלך"], between: ["בין"], through: ["דרך"], up: ["למעלה"], down: ["למטה"], out: ["החוצה"],
  off: ["כבוי", "מ־"], near: ["ליד"], since: ["מאז"], until: ["עד"], around: ["מסביב", "בערך"], like: ["לאהוב", "כמו"],
  // very common verbs
  go: ["ללכת", "לנסוע"], went: ["הלך"], gone: ["הלך (צורה שלישית)"], come: ["לבוא"], came: ["בא"],
  get: ["לקבל", "להשיג"], got: ["קיבל"], make: ["לעשות", "להכין"], made: ["עשה", "הכין"],
  take: ["לקחת"], took: ["לקח"], give: ["לתת"], gave: ["נתן"], see: ["לראות"], saw: ["ראה"],
  know: ["לדעת", "להכיר"], knew: ["ידע"], think: ["לחשוב"], thought: ["חשב", "מחשבה"],
  want: ["לרצות"], need: ["להזדקק", "צריך"], say: ["לומר"], said: ["אמר"], tell: ["לספר"], told: ["סיפר"],
  ask: ["לשאול", "לבקש"], use: ["להשתמש"], find: ["למצוא"], found: ["מצא"], feel: ["להרגיש"], felt: ["הרגיש"],
  look: ["להסתכל", "להיראות"], put: ["לשים"], keep: ["לשמור"], let: ["לתת, להרשות"], start: ["להתחיל"],
  try: ["לנסות"], help: ["לעזור"], call: ["להתקשר", "לקרוא"], work: ["לעבוד", "עבודה"], live: ["לגור", "לחיות"],
  // everyday nouns and adjectives
  good: ["טוב"], bad: ["רע"], new: ["חדש"], old: ["ישן", "זקן"], big: ["גדול"], small: ["קטן"],
  time: ["זמן", "פעם"], day: ["יום"], year: ["שנה"], people: ["אנשים"], man: ["גבר"], woman: ["אישה"],
  thing: ["דבר"], way: ["דרך"], home: ["בית"], name: ["שם"], friend: ["חבר"], job: ["עבודה"],
};
