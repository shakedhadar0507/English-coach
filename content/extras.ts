import type { Exercise } from "./schema";
import { err, fill, fix, mc, order, rewrite } from "./dsl";

/** Extra hand-written practice appended to existing lessons (keyed by lesson slug). */
export const extraExercises: Record<string, Exercise[]> = {
  "a1-now-grammar": [
    fill("Shh! The baby ___ (sleep).", [["is sleeping", "'s sleeping"]], { grammar: "present-continuous", he: "Shh מראה שזה קורה עכשיו: is sleeping.", en: "Happening now: is sleeping." }),
    mc("What ___ you doing right now?", ["are", "do", "is", "does"], 0, { grammar: "present-continuous", he: "שאלה בהווה מתמשך עם you: are you doing.", en: "Present continuous question: are you doing." }),
    fix("They is playing football now.", ["They are playing football now.", "They're playing football now."], { grammar: "present-continuous", he: "עם they משתמשים ב־are.", en: "Use 'are' with 'they'." }),
    fill("I ___ (not / watch) TV at the moment. I'm reading.", [["am not watching", "'m not watching"]], { grammar: "present-continuous", he: "שלילה בהווה מתמשך: am not ואחריו פועל עם ing.", en: "Negative: am not + -ing." }),
    err(["She", "is", "liking", "this song."], 2, { grammar: "present-continuous", he: "like הוא פועל מצב, ולכן she likes ולא is liking.", en: "'Like' is stative: she likes." }),
  ],
  "a1-now-questions": [
    mc("___ old are you?", ["How", "What", "Where", "Who"], 0, { grammar: "questions-negatives", he: "על גיל שואלים How old.", en: "Ask about age with 'How old'." }),
    fix("Does she works here?", ["Does she work here?"], { grammar: "questions-negatives", he: "אחרי does הפועל בצורת הבסיס: work.", en: "After 'does', use the base verb." }),
    order("Why are you learning English?", { grammar: "questions-negatives", he: "מילת שאלה, are, הנושא ואז הפועל.", en: "Question word + are + subject + verb-ing." }),
    mc("I ___ like spicy food.", ["don't", "doesn't", "not", "am not"], 0, { grammar: "questions-negatives", he: "שלילה בהווה פשוט עם I: don't.", en: "Negative with I: don't." }),
    fill("___ does the class start? At nine.", [["When", "What time"]], { grammar: "questions-negatives", he: "התשובה היא שעה, ולכן שואלים When או What time.", en: "The answer is a time: When / What time." }),
  ],
  "a1-town-articles": [
    mc("Can you close ___ door, please?", ["a", "an", "the", "—"], 2, { grammar: "articles", he: "מדובר בדלת מסוימת שברורה לשנינו, ולכן the.", en: "A specific door we both know: the." }),
    mc("My sister is ___ engineer.", ["a", "an", "the", "—"], 1, { grammar: "articles", he: "engineer מתחיל בצליל תנועה, ולכן an.", en: "Vowel sound: an engineer." }),
    fix("I love the music.", ["I love music."], { grammar: "articles", he: "על דבר כללי לא משתמשים ב־the.", en: "General things take no article." }),
    fill("We stayed in ___ hotel near ___ beach.", [["a"], ["the"]], { grammar: "articles", he: "מלון כלשהו: a. החוף המסוים של העיר: the.", en: "Any hotel: a. The specific beach: the." }),
    mc("She plays ___ guitar very well.", ["a", "an", "the", "—"], 2, { grammar: "articles", he: "עם כלי נגינה משתמשים ב־the: play the guitar.", en: "Instruments take 'the'." }),
  ],
  "b1-career-grammar": [
    mc("I ___ here since 2022.", ["work", "worked", "have worked", "am working"], 2, { grammar: "present-perfect", he: "since עם present perfect: have worked.", en: "since + present perfect." }),
    fill("By the time I arrived, the meeting ___ already ___ (start).", [["had"], ["started"]], { grammar: "past-perfect", he: "פעולה שקרתה לפני פעולה אחרת בעבר: had started.", en: "Earlier past action: had started." }),
    fix("I have seen him yesterday.", ["I saw him yesterday."], { grammar: "present-perfect", he: "עם yesterday משתמשים ב־past simple.", en: "With 'yesterday', use the past simple." }),
    mc("How long ___ you known her?", ["do", "did", "have", "are"], 2, { grammar: "present-perfect", he: "How long עם present perfect: have you known.", en: "How long + present perfect." }),
    rewrite("I started this job three years ago.", "Rewrite with 'for' and the present perfect.", "כתוב מחדש עם for ועם present perfect.", ["I have had this job for three years.", "I've had this job for three years.", "I have worked in this job for three years.", "I've worked in this job for three years."], { grammar: "present-perfect", he: "for ואחריו משך הזמן, עם have had או have worked.", en: "for + period, with the present perfect." }),
  ],
  "b1-opinions-grammar": [
    mc("If it rains tomorrow, we ___ the trip.", ["cancel", "will cancel", "would cancel", "cancelled"], 1, { grammar: "conditionals", he: "תנאי ראשון: if בהווה, ואחריו will.", en: "First conditional: if + present, will." }),
    fill("If I ___ (be) you, I would take the offer.", [["were", "was"]], { grammar: "conditionals", he: "בתנאי שני אומרים If I were you.", en: "Second conditional: If I were you." }),
    fix("If I will see her, I will tell her.", ["If I see her, I will tell her.", "If I see her, I'll tell her."], { grammar: "conditionals", he: "אחרי if לא משתמשים ב־will.", en: "No 'will' after 'if'." }),
    mc("You ___ wear a suit. It's a casual event.", ["mustn't", "don't have to", "can't", "shouldn't to"], 1, { grammar: "modal-verbs", he: "don't have to פירושו לא חייבים, אבל מותר.", en: "don't have to = not necessary." }),
    order("What would you do if you lost your job?", { grammar: "conditionals", he: "שאלה בתנאי שני: would ואחריו if בעבר.", en: "Second conditional question." }),
  ],
  "b2-meetings-grammar": [
    mc("She said she ___ the report the next day.", ["will send", "would send", "sends", "sent"], 1, { grammar: "reported-speech", he: "בדיבור עקיף will הופך ל־would.", en: "Reported speech: will → would." }),
    rewrite("\"I am working on it,\" he said.", "Report the sentence.", "העבר את המשפט לדיבור עקיף.", ["He said he was working on it.", "He said that he was working on it."], { grammar: "reported-speech", he: "am working הופך ל־was working.", en: "am working → was working." }),
    fix("He asked me where was the office.", ["He asked me where the office was."], { grammar: "reported-speech", he: "בשאלה עקיפה הסדר הוא כמו במשפט רגיל: where the office was.", en: "Reported questions use statement word order." }),
    mc("The manager told us ___ late again.", ["not be", "not to be", "don't be", "to not being"], 1, { grammar: "reported-speech", he: "בקשה או הוראה בדיבור עקיף: told us not to be.", en: "Reported instruction: told + object + not to." }),
    fill("They asked ___ we could finish by Friday.", [["if", "whether"]], { grammar: "reported-speech", he: "שאלת כן או לא בדיבור עקיף: if או whether.", en: "Yes/no questions: if/whether." }),
  ],
  "b2-pitch-grammar": [
    fill("The prototype ___ (test) by fifty users last month.", [["was tested"]], { grammar: "passive-voice", he: "סביל בעבר: was ואחריו צורה שלישית.", en: "Past passive: was tested." }),
    mc("The person ___ idea won the prize is my colleague.", ["who", "whose", "which", "whom"], 1, { grammar: "relative-clauses", he: "whose מציין שייכות: האדם שהרעיון שלו.", en: "'whose' shows possession." }),
  ],
  "c1-precision-grammar": [
    mc("Never ___ such a successful launch.", ["I have seen", "have I seen", "I saw", "did I saw"], 1, { grammar: "advanced-structures", he: "אחרי Never בתחילת משפט יש היפוך: have I seen.", en: "Inversion after 'Never'." }),
    fill("Had we ___ (know) about the bug, we would have fixed it.", [["known"]], { grammar: "advanced-structures", he: "Had we known הוא היפוך של If we had known.", en: "Inverted third conditional: Had we known." }),
    rewrite("If I hadn't missed the train, I would be at the meeting now.", "Rewrite starting with 'Had'.", "כתוב מחדש כך שהמשפט יתחיל ב־Had.", ["Had I not missed the train, I would be at the meeting now."], { grammar: "advanced-structures", he: "היפוך בתנאי: Had I not missed.", en: "Inversion: Had I not missed." }),
    mc("Not only ___ late, but he also forgot the slides.", ["he arrived", "did he arrive", "he did arrive", "arrived he"], 1, { grammar: "advanced-structures", he: "אחרי Not only בתחילת משפט: did he arrive.", en: "Inversion after 'Not only'." }),
  ],
  "c1-academic-grammar": [
    mc("The results ___ that the method is effective, although more research is needed.", ["prove", "suggest", "insist", "know"], 1, { grammar: "discourse-markers", he: "suggest הוא פועל מסויג שמתאים לכתיבה אקדמית.", en: "'suggest' is an appropriate hedging verb." }),
    fill("The sample was small; ___, the findings should be treated with caution.", [["therefore", "consequently", "hence", "thus"]], { grammar: "discourse-markers", he: "תוצאה לוגית: therefore או consequently.", en: "A logical result: therefore/consequently." }),
    fix("Despite of the limitations, the study is useful.", ["Despite the limitations, the study is useful.", "In spite of the limitations, the study is useful."], { grammar: "discourse-markers", he: "despite בלי of, או in spite of.", en: "'despite' without 'of'." }),
    mc("Which sentence is the most appropriately hedged?", ["This proves that social media causes depression.", "This may indicate a link between social media use and depression.", "Social media is definitely bad.", "Everyone knows social media causes depression."], 1, { grammar: "discourse-markers", he: "may indicate הוא ניסוח זהיר ומדויק.", en: "'may indicate' is appropriately cautious." }),
  ],
};
