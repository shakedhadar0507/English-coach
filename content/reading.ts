import type { CourseInput as Course } from "./schema";
import { mc, reading } from "./dsl";

const P_A1 = "Hi! My name is Dana. I am twenty-five years old and I live in a small apartment in Haifa. I work as a nurse at a big hospital. I usually start work at seven in the morning, so I get up very early. After work, I like to walk on the beach with my dog, Max. On Fridays, I have dinner with my parents. My mother is a great cook. On Saturdays, I sleep late and read a book.";
const P_A2 = "Last summer, Tom and his sister Emma went to Italy for ten days. They flew to Rome and stayed in a small hotel near the city center. On the first day, it was very hot, so they visited museums in the afternoon. Tom loved the food, especially the pizza, but Emma preferred the ice cream. On the fifth day, they took a train to Florence. Unfortunately, Emma lost her phone on the train, but a kind woman found it and called the hotel. At the end of the trip, they were tired but very happy.";
const P_B1 = "More and more companies now let their employees work from home two or three days a week. Supporters say this saves time and money, because people do not have to travel to the office every day. Many workers also say they can concentrate better at home. However, some managers are worried. They believe that new employees learn faster when they sit next to experienced colleagues, and that good ideas often come from informal conversations in the kitchen or the corridor. As a result, many companies have chosen a hybrid model, in which teams agree on fixed days when everyone comes to the office.";
const P_B2 = "When a small startup called Greenbox launched its reusable delivery boxes, investors were skeptical. Cardboard was cheap, and customers were used to throwing boxes away. Instead of competing on price, the founders focused on a narrow niche: high-end restaurants that delivered food every day and wanted to look environmentally responsible. Within a year, Greenbox had signed forty restaurants, and the boxes were being returned and reused an average of thirty times. The company's real breakthrough, however, came from data. Because every box carried a small tracking code, Greenbox could tell restaurants exactly how much waste they had avoided, which turned an environmental promise into a measurable marketing advantage.";
const P_C1 = "It is often assumed that multitasking makes us more productive. Yet a growing body of research suggests the opposite: what we call multitasking is, by and large, rapid task-switching, and each switch carries a cognitive cost. Studies have found that people who frequently juggle several media streams perform worse on tests of attention and memory than those who focus on one task at a time. Admittedly, the direction of causality remains contested; it is plausible that people who are already easily distracted are simply drawn to multitasking. Nevertheless, the practical implication is hard to ignore. Rather than attempting to do everything at once, knowledge workers may benefit from protecting long, uninterrupted blocks of time for demanding work.";

const unit = (level: "A1" | "A2" | "B1" | "B2" | "C1", slug: string, title_en: string, title_he: string, vocabulary: string[], minutes: number, exercises: ReturnType<typeof reading>[]) => ({
  slug: `reading-${slug}`, level, title_en, title_he,
  objectives: [{ en: "Understand the main idea and details of a text", he: "להבין את הרעיון המרכזי ואת הפרטים בטקסט" }, { en: "Guess the meaning of words from context", he: "לנחש משמעות של מילים מתוך ההקשר" }],
  vocabulary,
  lessons: [{ slug: `reading-${slug}-lesson`, kind: "reading" as const, minutes, title_en, title_he,
    intro_he: "קרא את הקטע בקצב שלך. אפשר להקיש על כל מילה כדי לראות תרגום, ואפשר להקשיב לקטע בכפתור הרמקול.",
    intro_en: "Read at your own pace. Tap any word to see its meaning, or listen to the passage.", exercises }],
});

export const readingCourse: Course = {
  slug: "reading-comprehension", category: "reading-comprehension", level: "A1",
  title_en: "Reading comprehension", title_he: "הבנת הנקרא",
  description_en: "Short real-life texts at every level, with questions on the main idea, details and vocabulary.",
  description_he: "טקסטים קצרים מהחיים בכל רמה, עם שאלות על הרעיון המרכזי, הפרטים ואוצר המילים.",
  goals: ["everyday", "academic", "general_fluency"],
  modules: [{
    slug: "reading-texts", title_en: "Texts by level", title_he: "טקסטים לפי רמה",
    units: [
      unit("A1", "a1-dana", "Dana's week", "השבוע של דנה", ["usually", "always", "family"], 8, [
        reading(P_A1, "Where does Dana live?", ["In Tel Aviv", "In Haifa", "In Eilat", "In a big house"], 1, { he: "כתוב: I live in a small apartment in Haifa.", en: "She lives in a small apartment in Haifa." }),
        reading(P_A1, "What is Dana's job?", ["Teacher", "Doctor", "Nurse", "Cook"], 2, { he: "I work as a nurse, כלומר היא אחות.", en: "She works as a nurse." }),
        reading(P_A1, "Why does Dana get up early?", ["She runs before work", "She starts work at seven", "Her dog wakes her up", "She studies in the morning"], 1, { he: "היא מתחילה לעבוד בשבע, ולכן קמה מוקדם.", en: "She starts work at seven, so she gets up early." }),
        reading(P_A1, "Who is Max?", ["Her brother", "Her friend", "Her dog", "Her neighbor"], 2, { he: "with my dog, Max, כלומר מקס הוא הכלב.", en: "Max is her dog." }),
        reading(P_A1, "What does Dana do on Fridays?", ["She works late", "She has dinner with her parents", "She reads a book", "She walks on the beach"], 1, { he: "בימי שישי היא אוכלת ארוחת ערב עם ההורים: On Fridays, I have dinner with my parents.", en: "She has dinner with her parents." }),
        reading(P_A1, "What does Dana do on Saturdays?", ["She sleeps late and reads", "She goes to the hospital", "She cooks for her parents", "She goes shopping"], 0, { he: "בשבת היא ישנה עד מאוחר וקוראת ספר.", en: "She sleeps late and reads a book." }),
        reading(P_A1, "In the text, 'a great cook' means:", ["She cooks very well", "She is a big woman", "She works in a restaurant", "She doesn't like cooking"], 0, { he: "great cook פירושו מבשלת מצוינת.", en: "A great cook cooks very well." }),
      ]),
      unit("A2", "a2-italy", "A trip to Italy", "טיול לאיטליה", ["luggage", "crowded", "recommend"], 9, [
        reading(P_A2, "How long was the trip?", ["Five days", "A week", "Ten days", "A month"], 2, { he: "for ten days, כלומר עשרה ימים.", en: "Ten days." }),
        reading(P_A2, "Where did they stay in Rome?", ["With friends", "In a small hotel near the center", "In a big hotel by the sea", "In an apartment"], 1, { he: "הם גרו במלון קטן ליד מרכז העיר.", en: "In a small hotel near the city center." }),
        reading(P_A2, "Why did they visit museums in the afternoon on the first day?", ["It was raining", "It was very hot", "The beach was closed", "Tom was tired"], 1, { he: "היה חם מאוד, ולכן הלכו למוזיאונים.", en: "Because it was very hot." }),
        reading(P_A2, "What did Emma like most?", ["Pizza", "Pasta", "Ice cream", "Coffee"], 2, { he: "אמה העדיפה את הגלידה.", en: "She preferred the ice cream." }),
        reading(P_A2, "How did they get to Florence?", ["By plane", "By car", "By bus", "By train"], 3, { he: "הם נסעו ברכבת לפירנצה.", en: "By train." }),
        reading(P_A2, "What happened to Emma's phone?", ["It broke", "She lost it, and a woman found it", "Someone stole it", "She left it at the hotel"], 1, { he: "היא איבדה את הטלפון ברכבת, ואישה נחמדה מצאה אותו.", en: "She lost it on the train and a kind woman found it." }),
        reading(P_A2, "The word 'Unfortunately' tells us that:", ["Something bad is coming", "Something funny is coming", "The trip is ending", "They were happy"], 0, { he: "unfortunately פירושו למרבה הצער, ומרמז שקרה משהו רע.", en: "It introduces something bad." }),
        reading(P_A2, "How did they feel at the end?", ["Angry", "Tired but happy", "Bored", "Sad"], 1, { he: "הם היו עייפים אבל מאוד שמחים.", en: "Tired but very happy." }),
      ]),
      unit("B1", "b1-hybrid", "Working from home", "עבודה מהבית", ["advantage", "disadvantage", "colleague", "in my opinion"], 9, [
        reading(P_B1, "What is the main topic of the text?", ["How to find a job", "Working from home and the office", "Office kitchens", "Training new managers"], 1, { he: "הטקסט עוסק בעבודה מהבית מול עבודה מהמשרד.", en: "Working from home versus the office." }),
        reading(P_B1, "According to supporters, why does working from home save time?", ["Meetings are shorter", "People don't travel to the office", "Managers give less work", "There are fewer emails"], 1, { he: "לא צריך לנסוע למשרד כל יום.", en: "People don't have to travel to the office." }),
        reading(P_B1, "Why are some managers worried?", ["Workers spend too much money", "New employees may learn more slowly", "Offices are too expensive", "People work too many hours"], 1, { he: "עובדים חדשים לומדים מהר יותר ליד עמיתים מנוסים.", en: "New employees learn faster next to experienced colleagues." }),
        reading(P_B1, "Where do good ideas often come from, according to managers?", ["Formal meetings", "Online courses", "Informal conversations", "Customer emails"], 2, { he: "מיצירת שיחות לא רשמיות במטבח ובמסדרון.", en: "From informal conversations." }),
        reading(P_B1, "What is a 'hybrid model' in this text?", ["Working only from home", "Working only in the office", "A mix of home and office days", "A new type of car"], 2, { he: "מודל היברידי הוא שילוב של ימים בבית וימים במשרד.", en: "A mix of home and office days." }),
        reading(P_B1, "The phrase 'As a result' introduces:", ["A cause", "A consequence", "An example", "A question"], 1, { he: "as a result פותח תוצאה.", en: "It introduces a consequence." }),
        mc("Which sentence best summarizes the text?", ["Working from home is always better.", "Companies are trying to balance the benefits of home and office work.", "Managers hate working from home.", "Most workers want to go back to the office full-time."], 1, { skill: "reading", he: "הטקסט מציג יתרונות וחסרונות ומסיים בפתרון של איזון.", en: "It presents both sides and ends with a balanced solution." }),
      ]),
      unit("B2", "b2-greenbox", "A green startup", "סטארט־אפ ירוק", ["evidence", "significant", "approach", "outcome"], 10, [
        reading(P_B2, "Why were investors skeptical at first?", ["The founders had no experience", "Cardboard was cheap and customers threw boxes away", "Restaurants didn't deliver food", "The boxes were too heavy"], 1, { he: "קרטון היה זול, והלקוחות היו רגילים לזרוק קופסאות.", en: "Cardboard was cheap and customers were used to throwing boxes away." }),
        reading(P_B2, "What was the founders' strategy?", ["Lower prices than cardboard", "Focus on a narrow niche of high-end restaurants", "Sell to supermarkets", "Advertise on TV"], 1, { he: "הם התמקדו בנישה צרה של מסעדות יוקרה.", en: "They focused on a narrow niche of high-end restaurants." }),
        reading(P_B2, "How many times was a box reused on average?", ["Four", "Ten", "Thirty", "Forty"], 2, { he: "בממוצע שלושים פעמים.", en: "Thirty times on average." }),
        reading(P_B2, "What was the company's 'real breakthrough'?", ["A cheaper box", "Using data to show how much waste was avoided", "Signing a deal with a supermarket", "Opening in Europe"], 1, { he: "פריצת הדרך הגיעה מהנתונים: הם הראו כמה פסולת נחסכה.", en: "Data showing how much waste was avoided." }),
        reading(P_B2, "The word 'skeptical' is closest in meaning to:", ["Excited", "Doubtful", "Angry", "Confused"], 1, { he: "skeptical פירושו ספקן, מפקפק.", en: "Skeptical means doubtful." }),
        reading(P_B2, "What does 'measurable marketing advantage' suggest?", ["Marketing became more expensive", "The environmental benefit could be shown in numbers", "The restaurants stopped marketing", "The boxes were measured"], 1, { he: "היתרון השיווקי היה ניתן למדידה, כלומר אפשר היה להראות אותו במספרים.", en: "The benefit could be shown in numbers." }),
        mc("What is the writer's main point?", ["Startups should always compete on price.", "Choosing the right niche and proving impact with data helped Greenbox succeed.", "Restaurants don't care about the environment.", "Cardboard is better than reusable boxes."], 1, { skill: "reading", he: "הרעיון המרכזי: בחירה נכונה של נישה והוכחת השפעה בעזרת נתונים.", en: "The right niche plus data-driven proof of impact." }),
      ]),
      unit("C1", "c1-multitasking", "The myth of multitasking", "המיתוס של ריבוי משימות", ["nuanced", "compelling", "by and large", "undermine"], 11, [
        reading(P_C1, "What is the writer's central claim?", ["Multitasking improves productivity", "Multitasking is mostly fast task-switching with a cost", "Media use has no effect on attention", "Knowledge workers should use more apps"], 1, { he: "ריבוי משימות הוא בעיקר מעבר מהיר בין משימות, ולכל מעבר יש מחיר.", en: "It is mostly rapid task-switching, which has a cognitive cost." }),
        reading(P_C1, "What did studies find about heavy multitaskers?", ["They performed better on memory tests", "They performed worse on attention and memory tests", "They slept less", "They earned more"], 1, { he: "הם הצליחו פחות במבחני קשב וזיכרון.", en: "They performed worse on tests of attention and memory." }),
        reading(P_C1, "Why does the writer say causality is 'contested'?", ["The studies were fake", "Distracted people may be drawn to multitasking, not caused by it", "Scientists agree completely", "There were no studies"], 1, { he: "ייתכן שאנשים שמוסחים בקלות פשוט נמשכים לריבוי משימות.", en: "Already-distracted people might simply prefer multitasking." }),
        reading(P_C1, "The word 'Admittedly' signals that the writer:", ["Is changing the topic", "Is acknowledging a limitation", "Is giving an example", "Is summarizing"], 1, { he: "admittedly פירושו יש להודות, ומציג הסתייגות.", en: "It acknowledges a limitation." }),
        reading(P_C1, "What does the writer recommend?", ["Using more devices", "Protecting long blocks of uninterrupted time", "Working fewer hours", "Avoiding all media"], 1, { he: "להגן על פרקי זמן ארוכים ללא הפרעות לעבודה תובענית.", en: "Protect long, uninterrupted blocks of time." }),
        reading(P_C1, "'By and large' in the text means:", ["Completely", "Mostly", "Rarely", "Quickly"], 1, { he: "by and large פירושו ברוב המקרים, בגדול.", en: "Mostly; generally." }),
        mc("Which best describes the tone of the text?", ["Emotional and angry", "Balanced and evidence-based", "Humorous", "Purely personal"], 1, { skill: "reading", he: "הטון מאוזן ומבוסס על מחקר, כולל הסתייגות.", en: "Balanced and evidence-based, with a caveat." }),
      ]),
    ],
  }],
};
