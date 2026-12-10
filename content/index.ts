import { grammarTopics } from "./grammar";
import { vocabulary } from "./vocabulary";
import { listening } from "./listening";
import { courseA1 } from "./courses/a1";
import { courseA2 } from "./courses/a2";
import { courseB1 } from "./courses/b1";
import { courseB2 } from "./courses/b2";
import { courseC1 } from "./courses/c1";
import { assessmentItems, placementListening } from "./assessment";
import type { ContentBundleInput } from "./validate";
import { augmentCourse, registerExisting, vocabCourse, vocabEntriesFromSets } from "./generate";
import { setsA1 } from "./vocab-sets/a1";
import { setsA2 } from "./vocab-sets/a2";
import { setsB1 } from "./vocab-sets/b1";
import { setsB2 } from "./vocab-sets/b2";
import { setsC1 } from "./vocab-sets/c1";
import { readingCourse } from "./reading";
import { clipsCourse, clipWordSets } from "./clips";
import { extraExercises } from "./extras";
import type { CourseInput } from "./schema";
import { mergeTopicVocabulary } from "./topics";

export const categories = [
  { slug: "everyday-conversations", title_en: "Everyday Conversations", title_he: "שיחות יומיומיות" },
  { slug: "vocabulary-essentials", title_en: "Vocabulary Essentials", title_he: "אוצר מילים חיוני" },
  { slug: "grammar-foundations", title_en: "Grammar Foundations", title_he: "יסודות הדקדוק" },
  { slug: "business-english", title_en: "Business English", title_he: "אנגלית עסקית" },
  { slug: "academic-english", title_en: "Academic English", title_he: "אנגלית אקדמית" },
  { slug: "travel-social", title_en: "Travel and Social Situations", title_he: "טיולים ומצבים חברתיים" },
  { slug: "professional-communication", title_en: "Professional Communication", title_he: "תקשורת מקצועית" },
  { slug: "reading-comprehension", title_en: "Reading Comprehension", title_he: "הבנת הנקרא" },
  { slug: "listening-comprehension", title_en: "Listening Comprehension", title_he: "הבנת הנשמע" },
  { slug: "idioms-expressions", title_en: "Natural Expressions and Idioms", title_he: "ביטויים וניבים" },
];

export const levels = [
  { code: "A1", ordinal: 1, title_en: "Beginner", title_he: "מתחילים", description_en: "Can understand and use familiar everyday expressions and very basic phrases.", description_he: "מבין ומשתמש בביטויים יומיומיים מוכרים ובמשפטים בסיסיים מאוד." },
  { code: "A2", ordinal: 2, title_en: "Elementary", title_he: "בסיסי", description_en: "Can communicate in simple, routine tasks on familiar topics.", description_he: "מסוגל לתקשר במשימות פשוטות ושגרתיות בנושאים מוכרים." },
  { code: "B1", ordinal: 3, title_en: "Intermediate", title_he: "בינוני", description_en: "Can deal with most situations while travelling and describe experiences, plans and opinions.", description_he: "מתמודד עם רוב המצבים בטיול, ומתאר חוויות, תוכניות ודעות." },
  { code: "B2", ordinal: 4, title_en: "Upper intermediate", title_he: "בינוני־גבוה", description_en: "Can interact with fluency and spontaneity with native speakers on a wide range of topics.", description_he: "מתקשר בשטף ובספונטניות עם דוברי שפת אם במגוון רחב של נושאים." },
  { code: "C1", ordinal: 5, title_en: "Advanced", title_he: "מתקדם", description_en: "Can express ideas fluently and precisely for social, academic and professional purposes.", description_he: "מבטא רעיונות בשטף ובדיוק, לצרכים חברתיים, אקדמיים ומקצועיים." },
  { code: "C2", ordinal: 6, title_en: "Proficient", title_he: "שליטה מלאה", description_en: "Can understand virtually everything heard or read and express themselves with precision and nuance.", description_he: "מבין כמעט כל דבר ששומע או קורא, ומתבטא בדיוק ובדקות." },
] as const;

const allVocabulary = mergeTopicVocabulary([...vocabulary, ...vocabEntriesFromSets([...setsA1, ...setsA2, ...setsB1, ...setsB2, ...setsC1, ...clipWordSets])]);
const allListening = [...listening, ...placementListening];
const handWritten: CourseInput[] = [courseA1, courseA2, courseB1, courseB2, courseC1, readingCourse].map((c) => {
  const copy = structuredClone(c);
  for (const m of copy.modules) for (const u of m.units) for (const l of u.lessons) {
    l.exercises = l.exercises.map((e, i) => (e.id ? e : { ...e, id: String(i + 1) }));
    (extraExercises[l.slug] ?? []).forEach((e, i) => l.exercises.push({ ...e, id: `x${i + 1}` }));
  }
  return copy;
});
registerExisting(handWritten.flatMap((c) => c.modules.flatMap((m) => m.units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)))));
registerExisting(assessmentItems.map((a) => a.exercise));
const vocabMap = new Map(allVocabulary.map((v) => [v.lemma.toLowerCase(), v]));
const grammarMap = new Map(grammarTopics.map((g) => [g.slug, g]));
const listeningMap = new Map(allListening.map((l) => [l.slug, l]));
const augmented = handWritten.map((c) => augmentCourse(structuredClone(c), vocabMap, grammarMap, listeningMap));

export const bundle: ContentBundleInput = {
  grammar: grammarTopics,
  vocabulary: allVocabulary,
  listening: allListening,
  courses: [
    ...augmented,
    clipsCourse,
    vocabCourse("A1", setsA1), vocabCourse("A2", setsA2), vocabCourse("B1", setsB1), vocabCourse("B2", setsB2), vocabCourse("C1", setsC1),
  ],
  assessment: assessmentItems,
};
