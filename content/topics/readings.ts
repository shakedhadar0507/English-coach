/** Short bonus readings, one per topic, each with multiple-choice questions. Answer = index of the correct option. */
export interface TopicReading {
  slug: string; topic: string; title: string; title_he: string;
  text: string; text_he: string;
  questions: { q: string; q_he: string; options: string[]; answer: number }[];
}

export const READINGS: TopicReading[] = [
  {
    slug: "garage-to-global", topic: "entrepreneurship", title: "From a garage to a global company", title_he: "ממוסך לחברה גלובלית",
    text: "Dana started her company in her parents' garage. She had a simple idea: an app that helps small shops manage their stock. For the first year she had no salary and no investors. She talked to fifty shop owners and changed the product many times. Slowly, customers started to pay. Today her company has two hundred employees and offices in three countries. Dana says the most important lesson was to listen to customers before building anything.",
    text_he: "דנה הקימה את החברה שלה במוסך של ההורים שלה. היה לה רעיון פשוט: אפליקציה שעוזרת לחנויות קטנות לנהל את המלאי. בשנה הראשונה לא הייתה לה משכורת ולא היו לה משקיעים. היא דיברה עם חמישים בעלי חנויות ושינתה את המוצר הרבה פעמים. לאט לאט לקוחות התחילו לשלם. היום יש לחברה שלה מאתיים עובדים ומשרדים בשלוש מדינות. דנה אומרת שהלקח החשוב ביותר היה להקשיב ללקוחות לפני שבונים משהו.",
    questions: [
      { q: "What does Dana's app do?", q_he: "מה האפליקציה של דנה עושה?", options: ["It helps shops manage their stock", "It sells clothes online", "It finds investors for startups", "It teaches people to code"], answer: 0 },
      { q: "What did Dana NOT have in the first year?", q_he: "מה לא היה לדנה בשנה הראשונה?", options: ["An idea", "Customers to talk to", "A salary", "A garage"], answer: 2 },
      { q: "What was her most important lesson?", q_he: "מה היה הלקח החשוב ביותר שלה?", options: ["Raise money early", "Listen to customers first", "Hire many people", "Open offices abroad"], answer: 1 },
    ],
  },
  {
    slug: "first-pitch", topic: "fundraising", title: "The first pitch", title_he: "הפיץ׳ הראשון",
    text: "Tom walked into the meeting with his pitch deck and a lot of fear. The investors had heard hundreds of pitches that month. Tom did not talk about technology at first. He told a short story about a real customer and the problem she had. Then he showed his numbers: the company was growing ten percent every month. The investors asked hard questions about competition and costs. Two weeks later they sent him a term sheet for a seed round of two million dollars.",
    text_he: "תום נכנס לפגישה עם מצגת המשקיעים שלו והרבה פחד. המשקיעים שמעו מאות פיצ׳ים באותו חודש. בהתחלה תום לא דיבר על טכנולוגיה. הוא סיפר סיפור קצר על לקוחה אמיתית ועל הבעיה שהייתה לה. אחר כך הוא הראה את המספרים שלו: החברה צמחה בעשרה אחוזים בכל חודש. המשקיעים שאלו שאלות קשות על תחרות ועל עלויות. שבועיים אחר כך הם שלחו לו מזכר הבנות לסבב סיד של שני מיליון דולר.",
    questions: [
      { q: "How did Tom start his pitch?", q_he: "איך תום פתח את הפיץ׳?", options: ["With technical details", "With a story about a customer", "With a joke", "With the price"], answer: 1 },
      { q: "How fast was the company growing?", q_he: "באיזה קצב החברה צמחה?", options: ["Two percent a year", "Ten percent a month", "Fifty percent a week", "It was not growing"], answer: 1 },
      { q: "What did the investors send after two weeks?", q_he: "מה המשקיעים שלחו אחרי שבועיים?", options: ["A rejection", "A term sheet", "A job offer", "A new pitch deck"], answer: 1 },
    ],
  },
  {
    slug: "quiet-manager", topic: "leadership", title: "The quiet manager", title_he: "המנהלת השקטה",
    text: "When Maya became a manager, she thought she had to have all the answers. She worked late every night and made every decision herself. After three months her team was tired and she was close to burnout. Her mentor gave her simple advice: ask more questions and delegate. Maya started weekly one-on-one meetings and let people own their projects. Productivity went up, and so did trust. Today she says leadership is not about being the smartest person in the room.",
    text_he: "כשמאיה הפכה למנהלת, היא חשבה שהיא חייבת לדעת את כל התשובות. היא עבדה עד מאוחר כל לילה וקיבלה כל החלטה בעצמה. אחרי שלושה חודשים הצוות שלה היה עייף והיא הייתה קרובה לשחיקה. המנטורית שלה נתנה לה עצה פשוטה: לשאול יותר שאלות ולהאציל סמכויות. מאיה התחילה פגישות אישיות שבועיות ונתנה לאנשים בעלות על הפרויקטים שלהם. הפרודוקטיביות עלתה, וגם האמון. היום היא אומרת שמנהיגות היא לא להיות האדם הכי חכם בחדר.",
    questions: [
      { q: "What was Maya's mistake at first?", q_he: "מה הייתה הטעות של מאיה בהתחלה?", options: ["She made every decision herself", "She did not come to work", "She hired too many people", "She never talked to her mentor"], answer: 0 },
      { q: "What did her mentor advise?", q_he: "מה המנטורית המליצה?", options: ["Work longer hours", "Ask more questions and delegate", "Fire the team", "Change jobs"], answer: 1 },
      { q: "What happened after the change?", q_he: "מה קרה אחרי השינוי?", options: ["The team left", "Productivity and trust went up", "Maya was fired", "Nothing changed"], answer: 1 },
    ],
  },
  {
    slug: "the-objection", topic: "sales", title: "\"It's too expensive\"", title_he: "״זה יקר מדי״",
    text: "Every salesperson hears the same objection: it's too expensive. Rina, a sales manager, has a simple method. First, she never argues. She asks the client what they are comparing the price to. Then she talks about value: how many hours the product saves and how much money that is worth. If the client still wants a discount, she asks for something in return, like a longer contract. \"A discount without a reason,\" she says, \"teaches the client that your price was never real.\"",
    text_he: "כל איש מכירות שומע את אותה התנגדות: זה יקר מדי. לרינה, מנהלת מכירות, יש שיטה פשוטה. קודם כול, היא אף פעם לא מתווכחת. היא שואלת את הלקוח למה הוא משווה את המחיר. אחר כך היא מדברת על ערך: כמה שעות המוצר חוסך וכמה כסף זה שווה. אם הלקוח עדיין רוצה הנחה, היא מבקשת משהו בתמורה, כמו חוזה ארוך יותר. ״הנחה בלי סיבה,״ היא אומרת, ״מלמדת את הלקוח שהמחיר שלך אף פעם לא היה אמיתי.״",
    questions: [
      { q: "What does Rina do first when she hears the objection?", q_he: "מה רינה עושה קודם כשהיא שומעת את ההתנגדות?", options: ["She gives a discount", "She asks what the client compares the price to", "She ends the meeting", "She argues"], answer: 1 },
      { q: "What does she ask for in return for a discount?", q_he: "מה היא מבקשת בתמורה להנחה?", options: ["A longer contract", "Cash", "A review", "Nothing"], answer: 0 },
      { q: "Why does she avoid a discount without a reason?", q_he: "למה היא נמנעת מהנחה בלי סיבה?", options: ["It is illegal", "It shows the price was never real", "Her boss forbids it", "Clients don't like discounts"], answer: 1 },
    ],
  },
  {
    slug: "viral-video", topic: "marketing", title: "A video that went viral", title_he: "סרטון שהפך לוויראלי",
    text: "A small coffee brand had almost no budget for advertising. One day the owner filmed a funny thirty-second video about a customer who ordered coffee in a very strange way. He posted it on social media without any plan. By the next morning it had two million views. Thousands of new followers asked where they could buy the coffee. The owner quickly built a simple landing page. Sales tripled in one month. His advice: tell real stories and don't try to look perfect.",
    text_he: "למותג קפה קטן כמעט לא היה תקציב לפרסום. יום אחד הבעלים צילם סרטון מצחיק של שלושים שניות על לקוח שהזמין קפה בצורה מאוד מוזרה. הוא העלה אותו לרשתות החברתיות בלי שום תוכנית. עד הבוקר שאחרי היו לו שני מיליון צפיות. אלפי עוקבים חדשים שאלו איפה אפשר לקנות את הקפה. הבעלים בנה מהר דף נחיתה פשוט. המכירות שולשו בתוך חודש. העצה שלו: לספר סיפורים אמיתיים ולא לנסות להיראות מושלם.",
    questions: [
      { q: "How long was the video?", q_he: "כמה זמן נמשך הסרטון?", options: ["Thirty seconds", "Ten minutes", "One hour", "Two minutes"], answer: 0 },
      { q: "What did the owner build after the video went viral?", q_he: "מה הבעלים בנה אחרי שהסרטון הפך לוויראלי?", options: ["A new factory", "A landing page", "A second shop", "A mobile game"], answer: 1 },
      { q: "What is his advice?", q_he: "מה העצה שלו?", options: ["Spend a lot on ads", "Tell real stories", "Hire an influencer", "Post every hour"], answer: 1 },
    ],
  },
  {
    slug: "fifty-thirty-twenty", topic: "personal-finance", title: "The 50/30/20 rule", title_he: "כלל ה־50/30/20",
    text: "Many people don't know where their salary goes. A simple budget can help. The 50/30/20 rule says: spend fifty percent of your income on needs, like rent and food; thirty percent on wants, like restaurants and trips; and save twenty percent. The savings should first build an emergency fund that covers three to six months of expenses. After that, you can save for bigger goals. The rule is not perfect, but it is a good place to start.",
    text_he: "הרבה אנשים לא יודעים לאן המשכורת שלהם הולכת. תקציב פשוט יכול לעזור. כלל ה־50/30/20 אומר: להוציא חמישים אחוז מההכנסה על צרכים, כמו שכר דירה ואוכל; שלושים אחוז על רצונות, כמו מסעדות וטיולים; ולחסוך עשרים אחוז. החסכונות צריכים קודם לבנות קרן חירום שמכסה שלושה עד שישה חודשים של הוצאות. אחרי זה אפשר לחסוך למטרות גדולות יותר. הכלל לא מושלם, אבל הוא נקודת התחלה טובה.",
    questions: [
      { q: "What percent should you save?", q_he: "כמה אחוזים כדאי לחסוך?", options: ["Fifty", "Thirty", "Twenty", "Ten"], answer: 2 },
      { q: "Which of these is a \"need\"?", q_he: "מה מהבאים הוא ״צורך״?", options: ["A trip abroad", "Rent", "A new game", "Restaurants"], answer: 1 },
      { q: "What should savings build first?", q_he: "מה החסכונות צריכים לבנות קודם?", options: ["A car fund", "An emergency fund", "A crypto wallet", "A wedding fund"], answer: 1 },
    ],
  },
  {
    slug: "boring-investor", topic: "investing", title: "The boring investor", title_he: "המשקיע המשעמם",
    text: "Avi checks the stock market once a year. Every month he puts the same amount of money into a low-cost index fund. When the market crashes, he doesn't sell; he keeps buying. His friends call him boring. Some of them made quick gains in crypto, but many also lost a lot. After twenty years, compound interest turned Avi's small monthly deposits into real wealth. \"Time in the market,\" he likes to say, \"beats timing the market.\"",
    text_he: "אבי בודק את שוק ההון פעם בשנה. בכל חודש הוא מכניס את אותו סכום לקרן מחקה מדד זולה. כשהשוק קורס, הוא לא מוכר; הוא ממשיך לקנות. החברים שלו קוראים לו משעמם. חלק מהם הרוויחו מהר בקריפטו, אבל רבים גם הפסידו הרבה. אחרי עשרים שנה, ריבית דריבית הפכה את ההפקדות החודשיות הקטנות של אבי לעושר אמיתי. ״זמן בשוק,״ הוא אוהב לומר, ״עדיף על תזמון השוק.״",
    questions: [
      { q: "What does Avi invest in every month?", q_he: "במה אבי משקיע בכל חודש?", options: ["Crypto", "A low-cost index fund", "Gold", "Real estate"], answer: 1 },
      { q: "What does Avi do when the market crashes?", q_he: "מה אבי עושה כשהשוק קורס?", options: ["He sells everything", "He keeps buying", "He stops investing", "He buys crypto"], answer: 1 },
      { q: "What helped turn his deposits into wealth?", q_he: "מה עזר להפוך את ההפקדות שלו לעושר?", options: ["Luck", "Compound interest", "A big inheritance", "Day trading"], answer: 1 },
    ],
  },
  {
    slug: "first-apartment", topic: "real-estate", title: "Buying a first apartment", title_he: "קונים דירה ראשונה",
    text: "Noa and Eli wanted to buy their first apartment. They had saved for a down payment for five years. Their real estate agent showed them ten places. Some were spacious but far from work; others were in a great location but needed a full renovation. Finally they found a three-bedroom apartment with a balcony and a parking spot. Before signing, their lawyer checked the deed and an appraiser confirmed the value. The bank approved a twenty-five-year mortgage.",
    text_he: "נועה ואלי רצו לקנות את הדירה הראשונה שלהם. הם חסכו להון עצמי במשך חמש שנים. המתווך שלהם הראה להם עשרה מקומות. חלקם היו מרווחים אבל רחוקים מהעבודה; אחרים היו במיקום מעולה אבל דרשו שיפוץ מלא. לבסוף הם מצאו דירת שלושה חדרי שינה עם מרפסת וחניה. לפני החתימה, עורך הדין שלהם בדק את נסח הטאבו ושמאי אישר את השווי. הבנק אישר משכנתא לעשרים וחמש שנים.",
    questions: [
      { q: "How long did they save for the down payment?", q_he: "כמה זמן הם חסכו להון העצמי?", options: ["One year", "Five years", "Ten years", "Twenty-five years"], answer: 1 },
      { q: "What did the apartment they bought have?", q_he: "מה היה בדירה שהם קנו?", options: ["A garden and a pool", "A balcony and a parking spot", "Two kitchens", "An office"], answer: 1 },
      { q: "Who checked the deed?", q_he: "מי בדק את נסח הטאבו?", options: ["The agent", "The bank", "Their lawyer", "The seller"], answer: 2 },
    ],
  },
  {
    slug: "fine-print", topic: "banking-tax", title: "Read the fine print", title_he: "לקרוא את האותיות הקטנות",
    text: "When Yossi became self-employed, he signed a contract with a new client without reading it carefully. Three months later the client paid late, and Yossi discovered a clause that allowed payment after ninety days. He also forgot to send invoices on time and had to pay a penalty to the tax office. Now he works with an accountant, reads the terms and conditions before signing, and keeps every receipt. \"The fine print,\" he says, \"is where the real contract is.\"",
    text_he: "כשיוסי הפך לעצמאי, הוא חתם על חוזה עם לקוח חדש בלי לקרוא אותו בעיון. שלושה חודשים אחר כך הלקוח שילם באיחור, ויוסי גילה סעיף שהתיר תשלום אחרי תשעים יום. הוא גם שכח לשלוח חשבוניות בזמן ונאלץ לשלם קנס לרשות המסים. עכשיו הוא עובד עם רואה חשבון, קורא את התנאים לפני שהוא חותם, ושומר כל קבלה. ״האותיות הקטנות,״ הוא אומר, ״הן המקום שבו נמצא החוזה האמיתי.״",
    questions: [
      { q: "What did the clause allow?", q_he: "מה הסעיף התיר?", options: ["Payment after ninety days", "Cancelling at any time", "A higher price", "Payment in cash"], answer: 0 },
      { q: "Why did Yossi pay a penalty?", q_he: "למה יוסי שילם קנס?", options: ["He parked illegally", "He sent invoices late", "He lost his ID", "He broke the contract"], answer: 1 },
      { q: "Who does Yossi work with now?", q_he: "עם מי יוסי עובד עכשיו?", options: ["A notary", "An accountant", "A real estate agent", "A recruiter"], answer: 1 },
    ],
  },
  {
    slug: "ai-assistant", topic: "tech-ai", title: "An AI assistant at work", title_he: "עוזר בינה מלאכותית בעבודה",
    text: "Last year a small insurance company started using an AI chatbot to answer simple customer questions. At first employees were worried that the robot would take their jobs. In reality, the chatbot handled the boring questions, and people had more time for complex cases. The company also used automation for reports, which saved ten hours a week. There were problems too: sometimes the model gave wrong answers, so a person still checks important replies. Privacy and security remain top priorities.",
    text_he: "בשנה שעברה חברת ביטוח קטנה התחילה להשתמש בצ׳טבוט של בינה מלאכותית כדי לענות על שאלות פשוטות של לקוחות. בהתחלה העובדים חששו שהרובוט ייקח להם את העבודה. בפועל, הצ׳טבוט טיפל בשאלות המשעממות, ולאנשים היה יותר זמן למקרים מורכבים. החברה גם השתמשה באוטומציה לדוחות, מה שחסך עשר שעות בשבוע. היו גם בעיות: לפעמים המודל נתן תשובות שגויות, ולכן אדם עדיין בודק תשובות חשובות. פרטיות ואבטחה נשארות בראש סדר העדיפויות.",
    questions: [
      { q: "What did the chatbot do?", q_he: "מה הצ׳טבוט עשה?", options: ["Answered simple customer questions", "Fired employees", "Sold insurance by phone", "Wrote code"], answer: 0 },
      { q: "How much time did automation save?", q_he: "כמה זמן האוטומציה חסכה?", options: ["One hour a month", "Ten hours a week", "Ten days a week", "No time"], answer: 1 },
      { q: "Why does a person still check important replies?", q_he: "למה אדם עדיין בודק תשובות חשובות?", options: ["The law requires it", "The model sometimes gives wrong answers", "Customers ask for it", "The chatbot is slow"], answer: 1 },
    ],
  },
  {
    slug: "tell-me-about-yourself", topic: "career", title: "\"Tell me about yourself\"", title_he: "״ספר לי על עצמך״",
    text: "Almost every job interview starts with the same question: tell me about yourself. Many candidates repeat their whole resume. A recruiter we spoke to suggests a better structure: present, past, future. Start with your current role and one achievement. Then explain the background that brought you here. Finish with why this position is the next step in your career path. Keep it under two minutes, and connect your strengths to the job description.",
    text_he: "כמעט כל ראיון עבודה מתחיל באותה שאלה: ספר לי על עצמך. הרבה מועמדים חוזרים על כל קורות החיים שלהם. מגייסת שדיברנו איתה מציעה מבנה טוב יותר: הווה, עבר, עתיד. התחל בתפקיד הנוכחי שלך ובהישג אחד. אחר כך הסבר את הרקע שהביא אותך לכאן. סיים בלמה המשרה הזו היא הצעד הבא במסלול הקריירה שלך. שמור על פחות משתי דקות, וחבר את החוזקות שלך לתיאור המשרה.",
    questions: [
      { q: "What mistake do many candidates make?", q_he: "איזו טעות הרבה מועמדים עושים?", options: ["They repeat their whole resume", "They arrive late", "They don't answer", "They ask about salary"], answer: 0 },
      { q: "What structure does the recruiter suggest?", q_he: "איזה מבנה המגייסת מציעה?", options: ["Future, past, present", "Present, past, future", "Only the past", "Only hobbies"], answer: 1 },
      { q: "How long should the answer be?", q_he: "כמה זמן התשובה צריכה להימשך?", options: ["Under two minutes", "About ten minutes", "Thirty seconds exactly", "As long as possible"], answer: 0 },
    ],
  },
  {
    slug: "better-meetings", topic: "meetings", title: "Shorter, better meetings", title_he: "ישיבות קצרות וטובות יותר",
    text: "A tech company noticed that its managers spent twenty hours a week in meetings. They introduced three rules. First, every meeting needs an agenda sent a day before. Second, meetings are twenty-five minutes, not an hour. Third, every meeting ends with clear action items and an owner for each one. If there is no agenda, anyone can cancel. After two months, people had more time for real work, and a survey showed that most employees preferred the new style.",
    text_he: "חברת הייטק שמה לב שהמנהלים שלה מבלים עשרים שעות בשבוע בישיבות. הם הנהיגו שלושה כללים. ראשית, כל ישיבה צריכה סדר יום שנשלח יום לפני. שנית, ישיבות נמשכות עשרים וחמש דקות, לא שעה. שלישית, כל ישיבה מסתיימת במשימות ברורות ובאחראי לכל אחת. אם אין סדר יום, כל אחד יכול לבטל. אחרי חודשיים לאנשים היה יותר זמן לעבודה אמיתית, וסקר הראה שרוב העובדים העדיפו את הסגנון החדש.",
    questions: [
      { q: "How long are meetings now?", q_he: "כמה זמן נמשכות הישיבות עכשיו?", options: ["One hour", "Twenty-five minutes", "Ten minutes", "Two hours"], answer: 1 },
      { q: "What happens if there is no agenda?", q_he: "מה קורה אם אין סדר יום?", options: ["The manager decides", "Anyone can cancel", "The meeting is longer", "Nothing"], answer: 1 },
      { q: "How does every meeting end?", q_he: "איך כל ישיבה מסתיימת?", options: ["With lunch", "With action items and owners", "With a vote", "With a presentation"], answer: 1 },
    ],
  },
  {
    slug: "the-talk-that-changed", topic: "talks", title: "A talk that changed a life", title_he: "הרצאה ששינתה חיים",
    text: "Ten years ago, Lior watched a short online talk about failure. The speaker described how he lost his first company and almost gave up. He said fear is normal, but regret is worse. Lior was working in a job he didn't love. The next week he signed up for an evening course in design. It was hard, and he failed his first project. But he kept going. Today he runs a small studio. \"That talk didn't give me a plan,\" he says. \"It gave me courage.\"",
    text_he: "לפני עשר שנים ליאור צפה בהרצאה קצרה ברשת על כישלון. המרצה תיאר איך הוא איבד את החברה הראשונה שלו וכמעט ויתר. הוא אמר שפחד הוא דבר נורמלי, אבל חרטה גרועה יותר. ליאור עבד בעבודה שהוא לא אהב. בשבוע שאחרי הוא נרשם לקורס ערב בעיצוב. זה היה קשה, והוא נכשל בפרויקט הראשון שלו. אבל הוא המשיך. היום הוא מנהל סטודיו קטן. ״ההרצאה הזו לא נתנה לי תוכנית,״ הוא אומר. ״היא נתנה לי אומץ.״",
    questions: [
      { q: "What was the talk about?", q_he: "על מה הייתה ההרצאה?", options: ["Failure", "Cooking", "Investing", "Travel"], answer: 0 },
      { q: "According to the speaker, what is worse than fear?", q_he: "לפי המרצה, מה גרוע יותר מפחד?", options: ["Failure", "Regret", "Hard work", "Money"], answer: 1 },
      { q: "What did the talk give Lior?", q_he: "מה ההרצאה נתנה לליאור?", options: ["A plan", "Money", "Courage", "A job"], answer: 2 },
    ],
  },
  {
    slug: "friday-dinner", topic: "family", title: "Friday dinner", title_he: "ארוחת שישי",
    text: "In the Levi family, Friday dinner is a tradition. Three generations sit around one table: the grandparents, their four children, and nine grandchildren. Everyone brings a dish. The kids argue about who sits next to their grandmother. Phones stay in a basket by the door. Sometimes there are arguments about politics, but they always end with a hug. \"We are all busy during the week,\" says the youngest daughter, \"but on Friday we remember that family comes first.\"",
    text_he: "במשפחת לוי, ארוחת שישי היא מסורת. שלושה דורות יושבים סביב שולחן אחד: הסבא והסבתא, ארבעת הילדים שלהם ותשעה נכדים. כל אחד מביא מנה. הילדים מתווכחים מי יושב ליד סבתא. הטלפונים נשארים בסל ליד הדלת. לפעמים יש ויכוחים על פוליטיקה, אבל הם תמיד נגמרים בחיבוק. ״כולנו עסוקים במהלך השבוע,״ אומרת הבת הצעירה, ״אבל ביום שישי אנחנו זוכרים שהמשפחה באה קודם.״",
    questions: [
      { q: "How many generations sit at the table?", q_he: "כמה דורות יושבים ליד השולחן?", options: ["Two", "Three", "Four", "Nine"], answer: 1 },
      { q: "Where are the phones during dinner?", q_he: "איפה הטלפונים בזמן הארוחה?", options: ["On the table", "In a basket by the door", "In the car", "In the kitchen"], answer: 1 },
      { q: "How do the arguments end?", q_he: "איך הוויכוחים נגמרים?", options: ["With a hug", "With someone leaving", "With silence", "With a vote"], answer: 0 },
    ],
  },
  {
    slug: "morning-routine", topic: "everyday", title: "A better morning routine", title_he: "שגרת בוקר טובה יותר",
    text: "For years, Gal woke up late, checked his phone in bed, and rushed to work without breakfast. He was always tired and stressed. Then he changed his routine. He puts his phone in the kitchen at night, wakes up at six, drinks a glass of water, and walks for twenty minutes. He prepares breakfast and gets dressed before he looks at any message. His commute is the same, but he arrives calm. \"Small changes,\" he says, \"made my whole day different.\"",
    text_he: "במשך שנים גל התעורר מאוחר, בדק את הטלפון במיטה ומיהר לעבודה בלי ארוחת בוקר. הוא תמיד היה עייף ולחוץ. ואז הוא שינה את השגרה שלו. בלילה הוא שם את הטלפון במטבח, מתעורר בשש, שותה כוס מים והולך עשרים דקות. הוא מכין ארוחת בוקר ומתלבש לפני שהוא מסתכל על הודעה כלשהי. הנסיעה שלו לעבודה אותו דבר, אבל הוא מגיע רגוע. ״שינויים קטנים,״ הוא אומר, ״הפכו את כל היום שלי לשונה.״",
    questions: [
      { q: "Where does Gal put his phone at night now?", q_he: "איפה גל שם את הטלפון בלילה עכשיו?", options: ["Under his pillow", "In the kitchen", "In the car", "On the desk"], answer: 1 },
      { q: "What does he do right after drinking water?", q_he: "מה הוא עושה מיד אחרי ששתה מים?", options: ["Checks email", "Walks for twenty minutes", "Goes back to sleep", "Drives to work"], answer: 1 },
      { q: "How does he arrive at work now?", q_he: "איך הוא מגיע לעבודה עכשיו?", options: ["Late", "Calm", "Angry", "Hungry"], answer: 1 },
    ],
  },
  {
    slug: "kilometer-thirty-two", topic: "sports-health", title: "Kilometer thirty-two", title_he: "הקילומטר השלושים ושניים",
    text: "Every marathon runner knows the moment: around kilometer thirty-two, the body wants to stop. Runners call it hitting the wall. It happens when the muscles run out of energy. Good training helps: long runs build endurance, and eating carbohydrates during the race gives energy. Mental strategies matter too. Many runners break the last ten kilometers into small goals, one kilometer at a time. At the finish line, most of them say the same thing: the wall was real, but so was the joy.",
    text_he: "כל רץ מרתון מכיר את הרגע: בסביבות הקילומטר השלושים ושניים, הגוף רוצה לעצור. רצים קוראים לזה להגיע לקיר. זה קורה כשלשרירים נגמרת האנרגיה. אימון טוב עוזר: ריצות ארוכות בונות סיבולת, ואכילת פחמימות במהלך המרוץ נותנת אנרגיה. גם אסטרטגיות מנטליות חשובות. רצים רבים מחלקים את עשרת הקילומטרים האחרונים למטרות קטנות, קילומטר אחד בכל פעם. בקו הסיום, רובם אומרים אותו דבר: הקיר היה אמיתי, אבל גם השמחה.",
    questions: [
      { q: "When do runners usually hit the wall?", q_he: "מתי רצים בדרך כלל מגיעים לקיר?", options: ["At the start", "Around kilometer thirty-two", "After the finish line", "At kilometer five"], answer: 1 },
      { q: "What builds endurance?", q_he: "מה בונה סיבולת?", options: ["Long runs", "Sleeping late", "Short sprints only", "Skipping meals"], answer: 0 },
      { q: "What mental strategy is mentioned?", q_he: "איזו אסטרטגיה מנטלית מוזכרת?", options: ["Listening to loud music", "Breaking the distance into small goals", "Running with eyes closed", "Counting steps"], answer: 1 },
    ],
  },
  {
    slug: "missed-connection", topic: "travel", title: "A missed connection", title_he: "טיסת המשך שפוספסה",
    text: "Shira was flying to New York for a business meeting, with a short layover in Paris. Her first flight was delayed by two hours, and she missed her connection. At the airport desk she stayed calm and asked about the next flight. The airline booked her on an evening flight and gave her a meal voucher. Her luggage, however, went to New York without her. She arrived with only her carry-on and jet lag, but she made the meeting on time.",
    text_he: "שירה טסה לניו יורק לפגישה עסקית, עם עצירת ביניים קצרה בפריז. הטיסה הראשונה שלה התעכבה בשעתיים, והיא פספסה את טיסת ההמשך. בדלפק בשדה התעופה היא נשארה רגועה ושאלה על הטיסה הבאה. חברת התעופה הזמינה לה טיסת ערב ונתנה לה שובר לארוחה. המזוודות שלה, לעומת זאת, טסו לניו יורק בלעדיה. היא הגיעה רק עם תיק העלייה למטוס ועם ג׳ט לג, אבל הגיעה לפגישה בזמן.",
    questions: [
      { q: "Where was Shira's layover?", q_he: "איפה הייתה עצירת הביניים של שירה?", options: ["London", "Paris", "Rome", "Berlin"], answer: 1 },
      { q: "Why did she miss her connection?", q_he: "למה היא פספסה את טיסת ההמשך?", options: ["She overslept", "Her first flight was delayed", "She lost her passport", "She went shopping"], answer: 1 },
      { q: "What arrived in New York before her?", q_he: "מה הגיע לניו יורק לפניה?", options: ["Her luggage", "Her colleague", "Her laptop", "Nothing"], answer: 0 },
    ],
  },
  {
    slug: "the-new-restaurant", topic: "food", title: "The new restaurant", title_he: "המסעדה החדשה",
    text: "A new restaurant opened on our street last month. The menu is short: five starters, five main courses and three desserts. Everything is fresh and local. The chef changes the menu every season. We ordered a spicy fish dish, a vegetarian pasta and a salad to share. The portions were big and the food was delicious, though the pasta was a bit salty. The waiter was kind and knew every ingredient. With a tip, the bill was reasonable. We'll be back.",
    text_he: "בחודש שעבר נפתחה מסעדה חדשה ברחוב שלנו. התפריט קצר: חמש מנות ראשונות, חמש מנות עיקריות ושלושה קינוחים. הכול טרי ומקומי. השף מחליף את התפריט בכל עונה. הזמנו מנת דג חריפה, פסטה צמחונית וסלט לחלוק. המנות היו גדולות והאוכל היה טעים מאוד, אם כי הפסטה הייתה קצת מלוחה. המלצר היה נחמד והכיר כל מרכיב. עם הטיפ, החשבון היה סביר. נחזור.",
    questions: [
      { q: "How often does the chef change the menu?", q_he: "באיזו תדירות השף מחליף את התפריט?", options: ["Every day", "Every season", "Every year", "Never"], answer: 1 },
      { q: "What was the problem with the pasta?", q_he: "מה הייתה הבעיה עם הפסטה?", options: ["It was cold", "It was a bit salty", "It was too spicy", "It was small"], answer: 1 },
      { q: "What did they think of the bill?", q_he: "מה הם חשבו על החשבון?", options: ["It was reasonable", "It was too high", "It was wrong", "It was free"], answer: 0 },
    ],
  },
  {
    slug: "naming-feelings", topic: "emotions", title: "Name the feeling", title_he: "לתת שם לרגש",
    text: "Psychologists say that naming a feeling can make it smaller. Instead of saying \"I feel bad,\" try to be specific: am I frustrated, disappointed, worried or lonely? When we find the right word, the brain calms down a little. This also helps in relationships. Saying \"I was embarrassed when you said that\" is clearer than \"you always do this.\" Being honest about emotions is not weakness. It takes confidence, patience and practice.",
    text_he: "פסיכולוגים אומרים שמתן שם לרגש יכול להקטין אותו. במקום להגיד ״אני מרגיש רע,״ נסו להיות מדויקים: האם אני מתוסכל, מאוכזב, מודאג או בודד? כשאנחנו מוצאים את המילה הנכונה, המוח נרגע קצת. זה עוזר גם במערכות יחסים. להגיד ״הייתי נבוך כשאמרת את זה״ ברור יותר מ״אתה תמיד עושה את זה.״ כנות לגבי רגשות היא לא חולשה. היא דורשת ביטחון, סבלנות ותרגול.",
    questions: [
      { q: "What can naming a feeling do?", q_he: "מה מתן שם לרגש יכול לעשות?", options: ["Make it smaller", "Make it bigger", "Make it disappear forever", "Nothing"], answer: 0 },
      { q: "Which sentence is clearer in a relationship?", q_he: "איזה משפט ברור יותר במערכת יחסים?", options: ["You always do this", "I was embarrassed when you said that", "Whatever", "I feel bad"], answer: 1 },
      { q: "According to the text, honesty about emotions is...", q_he: "לפי הטקסט, כנות לגבי רגשות היא...", options: ["A weakness", "Not a weakness", "Rude", "Unnecessary"], answer: 1 },
    ],
  },
  {
    slug: "rates-and-prices", topic: "economy-news", title: "Why interest rates matter", title_he: "למה הריבית חשובה",
    text: "When inflation rises, the central bank usually raises the interest rate. Higher rates make loans and mortgages more expensive, so people and companies borrow and spend less. Lower demand helps prices stop rising. But there is a cost: growth slows, and in some cases unemployment goes up. That is why every interest rate announcement makes headlines. According to many experts, the goal is a soft landing: lower inflation without a recession.",
    text_he: "כשהאינפלציה עולה, הבנק המרכזי בדרך כלל מעלה את הריבית. ריבית גבוהה יותר מייקרת הלוואות ומשכנתאות, ולכן אנשים וחברות לווים ומוציאים פחות. ביקוש נמוך יותר עוזר למחירים להפסיק לעלות. אבל יש לזה מחיר: הצמיחה מאטה, ובמקרים מסוימים האבטלה עולה. זו הסיבה שכל הודעה על ריבית עולה לכותרות. לפי מומחים רבים, המטרה היא נחיתה רכה: אינפלציה נמוכה יותר בלי מיתון.",
    questions: [
      { q: "What does the central bank usually do when inflation rises?", q_he: "מה הבנק המרכזי בדרך כלל עושה כשהאינפלציה עולה?", options: ["Lowers taxes", "Raises the interest rate", "Prints less news", "Closes banks"], answer: 1 },
      { q: "What is one cost of higher rates?", q_he: "מה אחד המחירים של ריבית גבוהה?", options: ["Growth slows", "Prices rise faster", "Loans get cheaper", "Exports double"], answer: 0 },
      { q: "What is a \"soft landing\"?", q_he: "מה זו ״נחיתה רכה״?", options: ["Lower inflation without a recession", "A cheap flight", "A market crash", "Higher unemployment"], answer: 0 },
    ],
  },
  {
    slug: "desert-wind-and-sun", topic: "green-energy", title: "Power from wind and sun", title_he: "חשמל מרוח ומשמש",
    text: "Ten years ago, most of the country's electricity came from coal and natural gas. Today, more and more power comes from renewable energy. Solar fields cover parts of the desert, and new wind turbines turn in the north. The biggest challenge is storage: the sun does not shine at night, and the wind does not always blow. That is why companies are building large batteries next to the solar fields. Experts say that with enough storage, clean energy can be both cheap and reliable.",
    text_he: "לפני עשר שנים רוב החשמל במדינה הגיע מפחם ומגז טבעי. היום יותר ויותר חשמל מגיע מאנרגיה מתחדשת. שדות סולאריים מכסים חלקים מהמדבר, וטורבינות רוח חדשות מסתובבות בצפון. האתגר הגדול ביותר הוא אגירה: השמש לא זורחת בלילה, והרוח לא תמיד נושבת. לכן חברות בונות סוללות גדולות ליד השדות הסולאריים. מומחים אומרים שעם מספיק אגירה, אנרגיה נקייה יכולה להיות גם זולה וגם אמינה.",
    questions: [
      { q: "Where did most electricity come from ten years ago?", q_he: "מאיפה הגיע רוב החשמל לפני עשר שנים?", options: ["Wind turbines", "Coal and natural gas", "Solar fields", "Batteries"], answer: 1 },
      { q: "What is the biggest challenge?", q_he: "מה האתגר הגדול ביותר?", options: ["Finding land", "Paying workers", "Cold weather", "Storage"], answer: 3 },
      { q: "Why are companies building batteries?", q_he: "למה חברות בונות סוללות?", options: ["To sell to cars", "To replace the grid", "To store power for the night", "To heat water"], answer: 2 },
    ],
  },
  {
    slug: "panels-on-the-roof", topic: "solar", title: "Solar panels on our roof", title_he: "פאנלים סולאריים על הגג שלנו",
    text: "Last year our building committee decided to install solar panels on the roof. Three installers came to do a site survey and gave us quotes. We chose a company that offered a twenty-five-year warranty. The installation took only four days. Now the panels produce more electricity than the building uses at noon, and we sell the surplus back to the grid. The payback period is about six years. The only work we do is clean the dust off the panels twice a year.",
    text_he: "בשנה שעברה ועד הבית שלנו החליט להתקין פאנלים סולאריים על הגג. שלושה מתקינים הגיעו לסקר אתר ונתנו לנו הצעות מחיר. בחרנו חברה שהציעה אחריות לעשרים וחמש שנים. ההתקנה לקחה רק ארבעה ימים. עכשיו הפאנלים מייצרים בצהריים יותר חשמל ממה שהבניין צורך, ואנחנו מוכרים את העודף בחזרה לרשת. תקופת ההחזר היא בערך שש שנים. העבודה היחידה שאנחנו עושים היא לנקות את האבק מהפאנלים פעמיים בשנה.",
    questions: [
      { q: "Why did they choose the company?", q_he: "למה הם בחרו בחברה?", options: ["It offered a long warranty", "It was the cheapest", "It was the closest", "It used robots"], answer: 0 },
      { q: "What happens to the extra electricity?", q_he: "מה קורה לחשמל העודף?", options: ["It is wasted", "It charges cars", "It is sold back to the grid", "It heats the pool"], answer: 2 },
      { q: "What maintenance do the panels need?", q_he: "איזו תחזוקה הפאנלים צריכים?", options: ["Painting every month", "Cleaning twice a year", "Nothing at all", "A new inverter every year"], answer: 1 },
    ],
  },
  {
    slug: "four-bins", topic: "recycling", title: "Four bins in the kitchen", title_he: "ארבעה פחים במטבח",
    text: "When Noa moved into her new apartment, she decided to sort her waste at home. She put four small bins in the kitchen: one for packaging, one for paper, one for glass and one for food waste. At first it felt like extra work. After a month it became a habit. Her regular trash bag now fills up only once a week instead of every day. She also started to bring her own bags to the supermarket and to refill bottles instead of buying new ones.",
    text_he: "כשנועה עברה לדירה החדשה שלה, היא החליטה למיין את הפסולת בבית. היא שמה ארבעה פחים קטנים במטבח: אחד לאריזות, אחד לנייר, אחד לזכוכית ואחד לפסולת מזון. בהתחלה זה הרגיש כמו עבודה נוספת. אחרי חודש זה הפך להרגל. שקית האשפה הרגילה שלה מתמלאת עכשיו רק פעם בשבוע במקום כל יום. היא גם התחילה להביא שקיות משלה לסופר ולמלא מחדש בקבוקים במקום לקנות חדשים.",
    questions: [
      { q: "How many bins did Noa put in the kitchen?", q_he: "כמה פחים נועה שמה במטבח?", options: ["Two", "Three", "Four", "Five"], answer: 2 },
      { q: "How did it feel at first?", q_he: "איך זה הרגיש בהתחלה?", options: ["Easy and fun", "Expensive", "Dangerous", "Like extra work"], answer: 3 },
      { q: "How often does her trash bag fill up now?", q_he: "כל כמה זמן שקית האשפה שלה מתמלאת עכשיו?", options: ["Every day", "Once a week", "Once a month", "Twice a day"], answer: 1 },
    ],
  },
  {
    slug: "birds-of-the-hula", topic: "nature", title: "The birds of the Hula Valley", title_he: "הציפורים של עמק החולה",
    text: "Every autumn, about half a billion birds fly over Israel on their migration from Europe to Africa. Many of them stop to rest in the Hula Valley. Seventy years ago the wetland there was drained for farming, and many species disappeared. Later, part of the lake was restored, and the birds came back. Today thousands of cranes spend the winter in the valley, and visitors come from all over the world to watch them. It is a good example of how nature can recover when we give it space.",
    text_he: "בכל סתיו בערך חצי מיליארד ציפורים עפות מעל ישראל בנדידה שלהן מאירופה לאפריקה. רבות מהן עוצרות לנוח בעמק החולה. לפני שבעים שנה ייבשו שם את הביצה לטובת חקלאות, ומינים רבים נעלמו. מאוחר יותר חלק מהאגם שוקם, והציפורים חזרו. היום אלפי עגורים מבלים את החורף בעמק, ומבקרים מגיעים מכל העולם כדי לצפות בהם. זו דוגמה טובה לאיך הטבע יכול להתאושש כשנותנים לו מקום.",
    questions: [
      { q: "Where do the birds fly in autumn?", q_he: "לאן הציפורים עפות בסתיו?", options: ["From Africa to Asia", "From Europe to Africa", "To the North Pole", "They do not move"], answer: 1 },
      { q: "Why did many species disappear?", q_he: "למה מינים רבים נעלמו?", options: ["There was a war", "It was too cold", "Hunters came", "The wetland was drained"], answer: 3 },
      { q: "What is the main message?", q_he: "מה המסר המרכזי?", options: ["Farming is always bad", "Birds do not need water", "Nature can recover with space", "Tourists harm nature"], answer: 2 },
    ],
  },
  {
    slug: "small-steps-big-change", topic: "sustainability", title: "Small steps, big change", title_he: "צעדים קטנים, שינוי גדול",
    text: "Many people think sustainability means giving up everything they enjoy. In fact, it often starts with small, everyday choices. You can buy less and choose quality products that last longer. You can repair a broken chair instead of throwing it away, or buy second-hand clothes. You can eat more local and seasonal food. One person cannot save the planet alone, but millions of small steps together create real change. As the saying goes: think globally, act locally.",
    text_he: "הרבה אנשים חושבים שקיימות פירושה לוותר על כל מה שהם נהנים ממנו. בפועל, היא מתחילה לעתים קרובות בבחירות קטנות ויומיומיות. אפשר לקנות פחות ולבחור מוצרים איכותיים שמחזיקים מעמד יותר זמן. אפשר לתקן כיסא שבור במקום לזרוק אותו, או לקנות בגדים יד שנייה. אפשר לאכול יותר מזון מקומי ועונתי. אדם אחד לא יכול להציל את כדור הארץ לבד, אבל מיליוני צעדים קטנים יחד יוצרים שינוי אמיתי. כמו שאומרים: לחשוב גלובלית, לפעול מקומית.",
    questions: [
      { q: "Where does sustainability often start?", q_he: "איפה קיימות מתחילה לעתים קרובות?", options: ["With small everyday choices", "With big laws only", "With giving up everything", "With buying more"], answer: 0 },
      { q: "What can you do with a broken chair?", q_he: "מה אפשר לעשות עם כיסא שבור?", options: ["Burn it", "Buy two more", "Repair it", "Hide it"], answer: 2 },
      { q: "What creates real change, according to the text?", q_he: "מה יוצר שינוי אמיתי לפי הטקסט?", options: ["One person alone", "Millions of small steps together", "Only new technology", "Nothing"], answer: 1 },
    ],
  },
  {
    slug: "hotter-summers", topic: "climate", title: "Hotter summers", title_he: "קיצים חמים יותר",
    text: "Scientists say the Middle East is warming almost twice as fast as the global average. Summers are getting longer and hotter, and heat waves are more frequent. Rainfall is becoming less predictable, with long dry periods and then sudden floods. Cities are especially hot because concrete and asphalt hold heat. To adapt, some cities plant more trees, build shaded streets and paint roofs white. At the same time, countries are trying to cut emissions so the warming slows down.",
    text_he: "מדענים אומרים שהמזרח התיכון מתחמם כמעט פי שניים מהר יותר מהממוצע העולמי. הקיצים נעשים ארוכים וחמים יותר, וגלי חום תכופים יותר. כמות הגשמים נעשית פחות צפויה, עם תקופות יבשות ארוכות ואז שיטפונות פתאומיים. ערים חמות במיוחד כי בטון ואספלט שומרים חום. כדי להסתגל, ערים מסוימות שותלות יותר עצים, בונות רחובות מוצלים וצובעות גגות בלבן. במקביל, מדינות מנסות להפחית פליטות כדי שההתחממות תאט.",
    questions: [
      { q: "How fast is the Middle East warming?", q_he: "באיזה קצב המזרח התיכון מתחמם?", options: ["Slower than average", "It is cooling", "The same as everywhere", "Almost twice the global average"], answer: 3 },
      { q: "Why are cities especially hot?", q_he: "למה ערים חמות במיוחד?", options: ["They are near the sea", "Concrete and asphalt hold heat", "They have too many trees", "They are in the mountains"], answer: 1 },
      { q: "Which is a way to adapt?", q_he: "מהי דרך להסתגל?", options: ["Building more roads", "Using more coal", "Cutting down parks", "Planting more trees"], answer: 3 },
    ],
  },
  {
    slug: "the-sustainability-manager", topic: "green-business", title: "A day as a sustainability manager", title_he: "יום של מנהלת קיימות",
    text: "Maya is the sustainability manager of a large food company. Her morning starts with a meeting about the carbon footprint of their products. Then she works with suppliers on a plan to reduce packaging. In the afternoon she presents results to the board: energy costs are down fifteen percent, and waste is down by a third. Maya says the key is to show that green goals are also good for business. When managers see the savings, they support the next project.",
    text_he: "מאיה היא מנהלת הקיימות של חברת מזון גדולה. הבוקר שלה מתחיל בפגישה על טביעת הרגל הפחמנית של המוצרים. אחר כך היא עובדת עם ספקים על תוכנית להפחתת אריזות. אחר הצהריים היא מציגה תוצאות לדירקטוריון: עלויות האנרגיה ירדו בחמישה עשר אחוזים, והפסולת ירדה בשליש. מאיה אומרת שהמפתח הוא להראות שיעדים ירוקים טובים גם לעסק. כשמנהלים רואים את החיסכון, הם תומכים בפרויקט הבא.",
    questions: [
      { q: "What does Maya work on with suppliers?", q_he: "על מה מאיה עובדת עם הספקים?", options: ["Raising prices", "Hiring workers", "Reducing packaging", "Opening shops"], answer: 2 },
      { q: "How much did energy costs drop?", q_he: "בכמה ירדו עלויות האנרגיה?", options: ["Fifteen percent", "Half", "Five percent", "They went up"], answer: 0 },
      { q: "What makes managers support new projects?", q_he: "מה גורם למנהלים לתמוך בפרויקטים חדשים?", options: ["New laws only", "Pressure from friends", "Seeing the savings", "Free lunches"], answer: 2 },
    ],
  },
  {
    slug: "first-electric-car", topic: "electric-transport", title: "My first electric car", title_he: "הרכב החשמלי הראשון שלי",
    text: "When I bought my first electric car, I was worried about range. Would the battery last from Tel Aviv to Eilat? After a few weeks the range anxiety was gone. I charge at home at night, when electricity is cheaper, and the car is full every morning. On long trips I stop at a fast charging station for twenty minutes and drink a coffee. The ride is quiet and smooth, and the running costs are much lower than with my old gas car.",
    text_he: "כשקניתי את הרכב החשמלי הראשון שלי, דאגתי לגבי טווח הנסיעה. האם הסוללה תספיק מתל אביב לאילת? אחרי כמה שבועות חרדת הטווח נעלמה. אני טוען בבית בלילה, כשהחשמל זול יותר, והרכב מלא בכל בוקר. בנסיעות ארוכות אני עוצר בעמדת טעינה מהירה לעשרים דקות ושותה קפה. הנסיעה שקטה וחלקה, ועלויות השימוש נמוכות בהרבה מאשר ברכב הבנזין הישן שלי.",
    questions: [
      { q: "What was the writer worried about?", q_he: "ממה הכותב דאג?", options: ["Color", "Range", "Safety belts", "Parking tickets"], answer: 1 },
      { q: "When does the writer charge at home?", q_he: "מתי הכותב טוען בבית?", options: ["At noon", "Only on weekends", "Never", "At night"], answer: 3 },
      { q: "How are the running costs compared to the old car?", q_he: "איך עלויות השימוש בהשוואה לרכב הישן?", options: ["Higher", "Much lower", "The same", "Unknown"], answer: 1 },
    ],
  },
];
