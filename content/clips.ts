/**
 * Real-world listening: short, very popular talks on entrepreneurship, money, business
 * and leadership. Videos are played with YouTube's official embedded player (no copies
 * are stored); the questions, word lists and explanations are our own.
 */
import type { CourseInput as Course, Exercise } from "./schema";
import { mc } from "./dsl";
import { card, matchPairs, type WordLike } from "./generate";
import { parseSet, type VocabSet } from "./vocab-sets/types";

interface Video { id: string; start?: number; end?: number; speaker: string; title: string }

function q(video: Video, question: string, question_he: string, options: string[], correct: number, he: string, en: string): Exercise {
  const ex = mc(question, options, correct, { he, en, skill: "listening", question_he });
  (ex.prompt as Record<string, unknown>).video = { id: video.id, ...(video.start ? { start: video.start } : {}), ...(video.end ? { end: video.end } : {}), speaker: video.speaker, title: video.title };
  return ex;
}

/** Key words for each clip. Format: lemma | pos | Hebrew | definition | example | Hebrew example */
export const clipWordSets: VocabSet[] = [
  { slug: "clips-movement", level: "B1", title_en: "How to start a movement", title_he: "איך מתחילים תנועה", lines: `
lone nut | ph | משוגע בודד | a person doing something strange all alone | At first, the dancer looks like a lone nut. | בהתחלה הרקדן נראה כמו משוגע בודד.
first follower | ph | העוקב הראשון | the first person who joins a new idea | The first follower turns a lone nut into a leader. | העוקב הראשון הופך משוגע בודד למנהיג.
tipping point | ph | נקודת מפנה | the moment when a small change becomes a big one | After the third person joined, we reached the tipping point. | אחרי שהאדם השלישי הצטרף, הגענו לנקודת המפנה.
momentum | n | תנופה | the force that keeps something growing | The project is gaining momentum. | הפרויקט צובר תנופה.
guts | n | אומץ | courage to do something difficult | It takes guts to be the first to stand up. | צריך אומץ כדי להיות הראשון שקם.
`},
  { slug: "clips-regret", level: "B1", title_en: "The regret minimization framework", title_he: "שיטת מזעור החרטה", lines: `
regret | n | חרטה | a sad feeling about something you did or didn't do | I have no regrets about leaving that job. | אין לי חרטות על כך שעזבתי את העבודה ההיא.
minimize | v | למזער / לצמצם | to make as small as possible | We want to minimize the risk. | אנחנו רוצים למזער את הסיכון.
haunt | v | לרדוף (מחשבה שלא מרפה) | to keep troubling your mind for a long time | Not trying would haunt me every day. | זה שלא ניסיתי היה רודף אותי כל יום.
project yourself | ph | לדמיין את עצמך (בעתיד) | to imagine yourself in another time or situation | Project yourself forward to age eighty. | דמיין את עצמך בגיל שמונים.
take a risk | col | לקחת סיכון | to do something that might fail | Starting a company means taking a risk. | להקים חברה פירושו לקחת סיכון.
`},
  { slug: "clips-dots", level: "B2", title_en: "Connecting the dots", title_he: "לחבר את הנקודות", lines: `
drop out | pv | לנשור (מלימודים) | to stop going to school or university before finishing | He dropped out of college after six months. | הוא נשר מהקולג' אחרי שישה חודשים.
connect the dots | id | לחבר את הנקודות | to understand how separate events are related | You can only connect the dots looking backwards. | אפשר לחבר את הנקודות רק במבט לאחור.
gut | n | תחושת בטן | your natural feeling about what is right | Trust your gut when you choose a path. | סמוך על תחושת הבטן שלך כשאתה בוחר דרך.
commencement | n | טקס סיום לימודים | a graduation ceremony at a university | He gave a famous commencement speech. | הוא נשא נאום מפורסם בטקס סיום הלימודים.
calligraphy | n | קליגרפיה (אמנות הכתב) | the art of beautiful handwriting | The calligraphy class changed how he saw letters. | שיעור הקליגרפיה שינה את האופן שבו ראה אותיות.
`},
  { slug: "clips-why", level: "B2", title_en: "Start with why", title_he: "להתחיל מלמה", lines: `
inspire | v | לעורר השראה | to make someone want to do something great | Great leaders inspire people to act. | מנהיגים גדולים מעוררים באנשים השראה לפעול.
purpose | n | מטרה / ייעוד | the reason why something exists | Every company needs a clear purpose. | כל חברה צריכה ייעוד ברור.
status quo | ph | המצב הקיים | the way things are now | They wanted to challenge the status quo. | הם רצו לערער על המצב הקיים.
golden circle | ph | מעגל הזהב | Sinek's model: why, how, what | The golden circle starts with why. | מעגל הזהב מתחיל מהשאלה למה.
outside in | ph | מבחוץ פנימה | starting from the outer part and moving to the center | Most companies communicate from the outside in. | רוב החברות מתקשרות מבחוץ פנימה.
`},
  { slug: "clips-customer", level: "C1", title_en: "Start with the customer", title_he: "להתחיל מהלקוח", lines: `
customer experience | col | חוויית הלקוח | how a customer feels when using a product | Start with the customer experience. | התחל מחוויית הלקוח.
work backwards | ph | לעבוד מהסוף להתחלה | to start from the goal and plan the steps back | We work backwards from what the user needs. | אנחנו עובדים מהסוף להתחלה, ממה שהמשתמש צריך.
effect change | col | לחולל שינוי | to make a change happen | It is hard to effect change in a big company. | קשה לחולל שינוי בחברה גדולה.
make a mistake | col | לעשות טעות | to do something wrong without meaning to | I have made this mistake more than anyone. | עשיתי את הטעות הזו יותר מכל אחד אחר.
gentleman | n | אדון / ג'נטלמן | a polite word for a man | The gentleman asked a hard question. | האדון שאל שאלה קשה.
`},
  { slug: "clips-millennials", level: "B2", title_en: "Millennials at work", title_he: "בני דור המילניום בעבודה", lines: `
entitled | adj | מרגיש שמגיע לו | believing you deserve things without effort | Some managers say young workers feel entitled. | יש מנהלים שאומרים שעובדים צעירים מרגישים שמגיע להם.
instant gratification | ph | סיפוק מיידי | getting what you want immediately | We live in a world of instant gratification. | אנחנו חיים בעולם של סיפוק מיידי.
impatience | n | חוסר סבלנות | not being able to wait calmly | Impatience can kill a career. | חוסר סבלנות יכול להרוס קריירה.
addiction | n | התמכרות | a strong need you can't control | Phone addiction hurts our relationships. | התמכרות לטלפון פוגעת במערכות היחסים שלנו.
fulfillment | n | סיפוק / הגשמה | a feeling of happiness from doing something meaningful | Job fulfillment takes time. | סיפוק מהעבודה לוקח זמן.
`},
];

const words = new Map(clipWordSets.map((s) => [s.slug, parseSet(s).map((w): WordLike => ({ lemma: w.lemma, pos: w.pos, he: w.he, def: w.def, ex: w.ex, exHe: w.exHe }))]));

function lessonFor(slug: string, video: Video, questions: Exercise[]): Exercise[] {
  const ws = words.get(slug)!;
  const m = matchPairs(ws, slug);
  // Meaning check for each key word, with the other words of the clip as distractors.
  const meaning = ws.map((w, i) => {
    const others = ws.filter((x) => x.lemma !== w.lemma).slice(i % 2, (i % 2) + 3).map((x) => x.he[0]);
    const ex = mc(`What does "${w.lemma}" mean?`, [w.he[0], ...others], 0, { he: `${w.lemma} פירושו ${w.he.join(" או ")}.`, en: w.def ?? w.lemma, question_he: "מה הפירוש בעברית?" });
    return { ...ex, id: `mean-${i + 1}` } as Exercise;
  });
  // The first question shows the player open; later ones keep a "watch again" button.
  ((questions[0].prompt as { video: Record<string, unknown> }).video).open = true;
  return [...ws.map(card), ...(m ? [m] : []), ...meaning, ...questions];
}

const V = {
  movement: { id: "V74AxCqOTvg", speaker: "Derek Sivers", title: "How to start a movement (TED)" },
  regret: { id: "jwG_qR6XmDQ", speaker: "Jeff Bezos", title: "The regret minimization framework" },
  dots: { id: "UF8uR6Z6KLc", end: 330, speaker: "Steve Jobs", title: "Stanford commencement: connecting the dots" },
  why: { id: "qp0HIF3SfI4", end: 480, speaker: "Simon Sinek", title: "How great leaders inspire action (TED)" },
  customer: { id: "oeqPrUmVz-o", speaker: "Steve Jobs", title: "Response to an insult (WWDC 1997)" },
  millennials: { id: "hER0Qp6QJNU", speaker: "Simon Sinek", title: "Millennials in the workplace" },
} satisfies Record<string, Video>;

const unit = (level: "B1" | "B2" | "C1", slug: string, title_en: string, title_he: string, intro_he: string, intro_en: string, exercises: Exercise[]) => ({
  slug: `clips-${slug}`, level, title_en, title_he,
  objectives: [{ en: "Understand a real, fast talk by a famous speaker", he: "להבין הרצאה אמיתית ומהירה של דובר מפורסם" }, { en: "Learn the key business expressions from the talk", he: "ללמוד את ביטויי המפתח העסקיים מההרצאה" }],
  lessons: [{ slug: `clips-${slug}-lesson`, kind: "listening" as const, minutes: 10, title_en, title_he, intro_he, intro_en, exercises }],
});

const WATCH_HE = "קודם תכיר את מילות המפתח, ואז צפה בקטע וענה על השאלות. אפשר להפעיל כתוביות באנגלית בנגן, ולחזור לקטע בכל שאלה.";
const WATCH_EN = "Learn the key words first, then watch the clip and answer. You can turn on English captions and rewatch during every question.";

export const clipsCourse: Course = {
  slug: "business-talks", category: "listening-comprehension", level: "B1",
  title_en: "Famous talks: business and leadership", title_he: "הרצאות מפורסמות: עסקים ומנהיגות",
  description_en: "Short, hugely popular talks on entrepreneurship, money, business and leadership, with key words and comprehension questions.",
  description_he: "קטעים קצרים ופופולריים מאוד על יזמות, כסף, עסקים ומנהיגות, עם מילות מפתח ושאלות הבנה.",
  goals: ["business", "presentations", "general_fluency"],
  modules: [{
    slug: "business-talks-clips", title_en: "Talks", title_he: "הרצאות",
    units: [
      unit("B1", "movement", "Derek Sivers: how to start a movement", "דרק סיברס: איך מתחילים תנועה", `הרצאה של שלוש דקות, מהפופולריות ביותר בתולדות טד, על מנהיגות ועל העוקב הראשון. ${WATCH_HE}`, `A 3-minute TED classic on leadership and the first follower. ${WATCH_EN}`,
        lessonFor("clips-movement", V.movement, [
          q(V.movement, "What is the video in the talk about?", "על מה הסרטון בהרצאה?", ["A man dancing alone, and the people who join him", "A company launching a new product", "A team running a marathon", "A teacher giving a lecture"], 0, "בהרצאה רואים גבר שרוקד לבד בפסטיבל, ואיך אנשים מצטרפים אליו בהדרגה.", "It shows a lone dancer and how people gradually join him."),
          q(V.movement, "According to Sivers, who turns a lone nut into a leader?", "לפי סיברס, מי הופך משוגע בודד למנהיג?", ["The first follower", "The crowd at the end", "The camera operator", "The leader himself"], 0, "המסר המרכזי: העוקב הראשון הוא שהופך משוגע בודד למנהיג.", "It's the first follower that transforms a lone nut into a leader."),
          q(V.movement, "How should a leader treat the first follower?", "איך מנהיג צריך להתייחס לעוקב הראשון?", ["As an equal", "As an employee", "As a competitor", "He should ignore him"], 0, "המנהיג מקבל את העוקב הראשון כשווה, ובכך המצב כבר לא סובב רק סביבו.", "The leader embraces the first follower as an equal."),
          q(V.movement, "Why do new people copy the followers and not the leader?", "למה אנשים חדשים מחקים את העוקבים ולא את המנהיג?", ["Because followers show them how to follow", "Because the leader is not dancing anymore", "Because followers are better dancers", "Because the leader asks them to"], 0, "אנשים חדשים מסתכלים על העוקבים כדי ללמוד איך להצטרף.", "New followers emulate the followers, not the leader."),
          q(V.movement, "What happens at the tipping point?", "מה קורה בנקודת המפנה?", ["Joining becomes less risky, so many people join", "The leader stops dancing", "People start to leave", "The music ends"], 0, "כשמספיק אנשים הצטרפו, כבר אין סיכון להצטרף, ולכן כולם מצטרפים.", "Once enough people join, it's no longer risky, so everyone joins."),
          q(V.movement, "What does Sivers ask the audience to do?", "מה סיברס מבקש מהקהל לעשות?", ["Have the guts to be the first to join a good idea", "Always be the leader", "Never dance in public", "Wait until many people join"], 0, "הוא מבקש שיהיה לנו אומץ להיות הראשונים להצטרף לרעיון טוב.", "Have the guts to be the first one to stand up and join."),
        ])),
      unit("B1", "regret", "Jeff Bezos: the regret minimization framework", "ג'ף בזוס: שיטת מזעור החרטה", `קטע קצר שבו מייסד אמזון מסביר איך החליט לעזוב עבודה טובה ולהקים חברה. ${WATCH_HE}`, `Amazon's founder explains how he decided to leave a good job and start a company. ${WATCH_EN}`,
        lessonFor("clips-regret", V.regret, [
          q(V.regret, "What decision is Bezos talking about?", "על איזו החלטה בזוס מדבר?", ["Leaving his job to start an internet company", "Buying a newspaper", "Moving to another country", "Going back to university"], 0, "הוא מספר איך החליט לעזוב עבודה טובה בוול סטריט כדי להקים חברת אינטרנט.", "Leaving a good Wall Street job to start an internet company."),
          q(V.regret, "What did his boss suggest?", "מה הבוס שלו הציע?", ["To think about it for a couple of days", "To start the company immediately", "To ask for a raise", "To find a partner"], 0, "הבוס ביקש ממנו לחשוב על זה יומיים לפני שהוא מחליט.", "His boss asked him to think about it for 48 hours."),
          q(V.regret, "In his framework, Bezos imagines himself at what age?", "בשיטה שלו, בזוס מדמיין את עצמו באיזה גיל?", ["Eighty", "Forty", "Sixty", "One hundred"], 0, "הוא מדמיין את עצמו בגיל שמונים ומסתכל אחורה על החיים.", "He projects himself forward to age 80."),
          q(V.regret, "What did he know he would NOT regret?", "על מה הוא ידע שהוא לא יתחרט?", ["Trying and failing", "Staying in his job", "Not trying at all", "Missing his bonus"], 0, "הוא ידע שאם ינסה וייכשל, הוא לא יתחרט על כך.", "He wouldn't regret trying and failing."),
          q(V.regret, "What did he think he WOULD regret?", "על מה הוא חשב שהוא כן יתחרט?", ["Never having tried", "Losing money", "Leaving New York", "Working too hard"], 0, "החרטה הגדולה הייתה לא לנסות בכלל.", "The one thing he might regret is never having tried."),
        ])),
      unit("B2", "dots", "Steve Jobs: connecting the dots", "סטיב ג'ובס: לחבר את הנקודות", `החלק הראשון מאחד הנאומים הנצפים בעולם, בטקס סיום הלימודים בסטנפורד. הקטע מסתיים אחרי הסיפור הראשון. ${WATCH_HE}`, `The first part of one of the most-watched speeches ever, at Stanford. The clip ends after the first story. ${WATCH_EN}`,
        lessonFor("clips-dots", V.dots, [
          q(V.dots, "How many stories does Jobs say he will tell?", "כמה סיפורים ג'ובס אומר שהוא יספר?", ["Three", "Two", "Five", "One"], 0, "הוא פותח ואומר שהוא רוצה לספר שלושה סיפורים מחייו.", "He wants to tell three stories from his life."),
          q(V.dots, "What did Jobs do after six months at Reed College?", "מה ג'ובס עשה אחרי שישה חודשים בקולג'?", ["He dropped out", "He became a teacher", "He moved to Japan", "He started Apple"], 0, "הוא נשר מהלימודים אחרי שישה חודשים, אבל המשיך להגיע לשיעורים שעניינו אותו.", "He dropped out after six months."),
          q(V.dots, "Which class later influenced the Mac?", "איזה שיעור השפיע מאוחר יותר על המחשב מקינטוש?", ["Calligraphy", "Mathematics", "Music", "Philosophy"], 0, "שיעור הקליגרפיה השפיע על הגופנים היפים של המקינטוש.", "The calligraphy class shaped the Mac's typography."),
          q(V.dots, "What did he do to get a good meal once a week?", "מה הוא עשה כדי לאכול ארוחה טובה פעם בשבוע?", ["Walked across town to a temple", "Worked in a restaurant", "Cooked for his friends", "Asked his parents for money"], 0, "הוא הלך ברגל לרוחב העיר למקדש, שם קיבל ארוחה טובה פעם בשבוע.", "He walked across town to a temple for a good meal."),
          q(V.dots, "According to Jobs, how can you connect the dots?", "לפי ג'ובס, איך אפשר לחבר את הנקודות?", ["Only looking backwards", "Only looking forward", "By making a detailed plan", "By asking other people"], 0, "אי אפשר לחבר את הנקודות במבט קדימה, רק במבט לאחור.", "You can only connect them looking backwards."),
          q(V.dots, "So what must you do, according to Jobs?", "אז מה צריך לעשות, לפי ג'ובס?", ["Trust that the dots will connect in your future", "Stop taking risks", "Always finish your degree", "Plan every step in advance"], 0, "צריך לסמוך על כך שהנקודות יתחברו בעתיד.", "You have to trust that the dots will somehow connect."),
        ])),
      unit("B2", "why", "Simon Sinek: start with why", "סיימון סינק: להתחיל מלמה", `אחת מהרצאות טד הנצפות ביותר אי פעם, על איך מנהיגים מעוררים השראה. הקטע כולל את שמונה הדקות הראשונות. ${WATCH_HE}`, `One of the most-watched TED talks ever. The clip covers the first eight minutes. ${WATCH_EN}`,
        lessonFor("clips-why", V.why, [
          q(V.why, "What are the three parts of the golden circle?", "מהם שלושת החלקים של מעגל הזהב?", ["Why, how, what", "Who, when, where", "Plan, build, sell", "Price, product, place"], 0, "מעגל הזהב בנוי משלוש שאלות: למה, איך ומה.", "Why, how, what."),
          q(V.why, "Where do most companies start when they communicate?", "מאיפה רוב החברות מתחילות כשהן מתקשרות?", ["With what they do", "With why they do it", "With their history", "With their price"], 0, "רוב החברות מתחילות ממה שהן עושות, כלומר מבחוץ פנימה.", "Most companies start with what, from the outside in."),
          q(V.why, "Which company does Sinek use as his main example?", "באיזו חברה סינק משתמש כדוגמה המרכזית?", ["Apple", "Google", "Amazon", "Microsoft"], 0, "הדוגמה המרכזית היא אפל, שמתחילה מהאמונה ולא מהמוצר.", "Apple."),
          q(V.why, "Complete Sinek's famous line: People don't buy what you do, they buy ___.", "השלם את המשפט המפורסם של סינק.", ["why you do it", "how much it costs", "what is new", "who you are"], 0, "המשפט המפורסם: אנשים לא קונים את מה שאתה עושה, הם קונים את הסיבה שבגללה אתה עושה את זה.", "People don't buy what you do, they buy why you do it."),
          q(V.why, "In Sinek's example, what does Apple say it believes in?", "בדוגמה של סינק, במה אפל אומרת שהיא מאמינה?", ["Challenging the status quo and thinking differently", "Making the cheapest computers", "Selling to big companies", "Copying successful products"], 0, "אפל מתחילה מהאמונה: לערער על המצב הקיים ולחשוב אחרת.", "Challenging the status quo and thinking differently."),
        ])),
      unit("B2", "millennials", "Simon Sinek: millennials in the workplace", "סיימון סינק: בני דור המילניום בעבודה", `ראיון ויראלי עם עשרות מיליוני צפיות, על דור צעיר בעבודה ועל טכנולוגיה וסבלנות. ${WATCH_HE}`, `A viral interview on young people at work, technology and patience. ${WATCH_EN}`,
        lessonFor("clips-millennials", V.millennials, [
          q(V.millennials, "How many main factors does Sinek describe?", "כמה גורמים מרכזיים סינק מתאר?", ["Four", "Two", "Six", "Ten"], 0, "הוא מתאר ארבעה גורמים: הורות, טכנולוגיה, חוסר סבלנות וסביבת העבודה.", "Four: parenting, technology, impatience and environment."),
          q(V.millennials, "Which of these is one of his factors?", "איזה מאלה הוא אחד הגורמים שהוא מונה?", ["Technology", "Weather", "Salary", "Education level"], 0, "הטכנולוגיה, ובמיוחד הטלפונים והרשתות החברתיות, היא אחד הגורמים.", "Technology is one of the four."),
          q(V.millennials, "What does he say phones and social media can create?", "מה לדבריו טלפונים ורשתות חברתיות יכולים ליצור?", ["Addiction", "Better sleep", "Deeper friendships", "Higher salaries"], 0, "הוא משווה את השימוש בטלפון ובמדיה החברתית להתמכרות.", "He compares it to an addiction."),
          q(V.millennials, "What does he say about job fulfillment and deep relationships?", "מה הוא אומר על סיפוק בעבודה ועל קשרים עמוקים?", ["They take time and are slow", "They come very quickly", "They are not important", "Only managers need them"], 0, "סיפוק בעבודה וקשרים עמוקים לוקחים זמן, ואין להם קיצור דרך.", "They are slow, meandering processes."),
          q(V.millennials, "Who does Sinek say must help young people?", "לפי סינק, מי צריך לעזור לצעירים?", ["Companies and their leaders", "Only their parents", "The government", "Nobody, they must do it alone"], 0, "לדבריו, האחריות היא על החברות והמנהלים לבנות להם סביבה תומכת.", "Companies and leaders have to help them."),
        ])),
      unit("C1", "customer", "Steve Jobs: start with the customer experience", "סטיב ג'ובס: להתחיל מחוויית הלקוח", `קטע מפורסם שבו משתתף בכנס מעליב את ג'ובס, והוא עונה בשקט ובחוכמה. אנגלית מהירה ברמה גבוהה. ${WATCH_HE}`, `A famous moment where Jobs answers an insult calmly. Fast, advanced English. ${WATCH_EN}`,
        lessonFor("clips-customer", V.customer, [
          q(V.customer, "How does Jobs react to the insult?", "איך ג'ובס מגיב להעלבה?", ["Calmly, and he admits the man is right in some areas", "He gets angry and leaves", "He refuses to answer", "He makes a joke and moves on"], 0, "הוא עונה בשקט, ואפילו מודה שהאיש צודק בחלק מהדברים.", "He answers calmly and admits the man is right in some areas."),
          q(V.customer, "According to Jobs, where should you start?", "לפי ג'ובס, מאיפה צריך להתחיל?", ["With the customer experience", "With the technology", "With the competition", "With the budget"], 0, "צריך להתחיל מחוויית הלקוח ולעבוד אחורה אל הטכנולוגיה.", "Start with the customer experience and work backwards."),
          q(V.customer, "What does he say is the wrong way?", "מה לדבריו הדרך הלא נכונה?", ["Starting with the technology and then looking for where to sell it", "Talking to customers", "Building a strong team", "Making a few mistakes"], 0, "הטעות היא להתחיל מהטכנולוגיה ואז לחפש איפה למכור אותה.", "You can't start with the technology and figure out where to sell it."),
          q(V.customer, "What does Jobs say about this mistake?", "מה ג'ובס אומר על הטעות הזו?", ["He has made it himself, many times", "Only other companies make it", "It never happens at Apple", "It is not important"], 0, "הוא מודה שהוא עצמו עשה את הטעות הזו אולי יותר מכל אחד באולם.", "He has made this mistake probably more than anybody in the room."),
          q(V.customer, "How does he see mistakes in general?", "איך הוא רואה טעויות באופן כללי?", ["As a sign that decisions are being made", "As a reason to fire people", "As something to hide", "As proof that a plan failed"], 0, "לדבריו טעויות יקרו, וזה טוב, כי זה אומר שמקבלים החלטות.", "Mistakes will happen, which means decisions are being made."),
        ])),
    ],
  }],
};
