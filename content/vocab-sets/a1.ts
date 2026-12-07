import type { VocabSet } from "./types";

/** Format per line: lemma | pos | Hebrew (/ separates renderings) | English definition | example | Hebrew example */
export const setsA1: VocabSet[] = [
  {
    slug: "a1-food", level: "A1", title_en: "Food and drinks", title_he: "אוכל ושתייה", lines: `
bread | n | לחם | a basic food made from flour and baked | I buy fresh bread every morning. | אני קונה לחם טרי כל בוקר.
cheese | n | גבינה | a food made from milk | This cheese is from France. | הגבינה הזו מצרפת.
egg | n | ביצה | an oval thing from a chicken that people eat | I eat an egg for breakfast. | אני אוכל ביצה לארוחת בוקר.
water | n | מים | the clear liquid we drink | Can I have a glass of water, please? | אפשר כוס מים, בבקשה?
juice | n | מיץ | a drink made from fruit | She drinks orange juice with lunch. | היא שותה מיץ תפוזים עם ארוחת הצהריים.
lunch | n | ארוחת צהריים | the meal in the middle of the day | We have lunch at one o'clock. | אנחנו אוכלים ארוחת צהריים באחת.
dinner | n | ארוחת ערב | the main meal in the evening | Dinner is ready! | ארוחת הערב מוכנה!
vegetable | n | ירק | a plant we eat, like a carrot or a tomato | Eat a vegetable with every meal. | תאכל ירק בכל ארוחה.
fruit | n | פרי / פירות | food like apples and bananas | I always have fruit after dinner. | אני תמיד אוכל פרי אחרי ארוחת הערב.
chicken | n | עוף / תרנגולת | a bird; its meat as food | We're having chicken and rice tonight. | הערב אנחנו אוכלים עוף ואורז.
delicious | adj | טעים | tasting very good | Your soup is delicious! | המרק שלך טעים!
thirsty | adj | צמא | needing to drink | I'm thirsty after the walk. | אני צמא אחרי ההליכה.
`},
  {
    slug: "a1-home", level: "A1", title_en: "At home", title_he: "בבית", lines: `
kitchen | n | מטבח | the room where you cook | We eat in the kitchen. | אנחנו אוכלים במטבח.
bedroom | n | חדר שינה | the room where you sleep | My bedroom is small but quiet. | חדר השינה שלי קטן אבל שקט.
bathroom | n | חדר רחצה / שירותים | the room with a shower and a toilet | The bathroom is next to the kitchen. | חדר הרחצה ליד המטבח.
living room | n | סלון | the room where you relax and watch TV | Let's watch a movie in the living room. | בוא נראה סרט בסלון.
table | n | שולחן | furniture with a flat top and legs | Put the plates on the table. | שים את הצלחות על השולחן.
chair | n | כיסא | a seat for one person | This chair is very comfortable. | הכיסא הזה מאוד נוח.
bed | n | מיטה | furniture you sleep on | I go to bed at eleven. | אני הולך למיטה באחת עשרה.
window | n | חלון | a glass opening in a wall | Please open the window. | בבקשה פתח את החלון.
door | n | דלת | you open it to enter a room | Close the door, please. | סגור את הדלת, בבקשה.
clean | v | לנקות | to remove dirt | I clean my room on Fridays. | אני מנקה את החדר שלי בימי שישי.
quiet | adj | שקט | with little or no noise | The library is very quiet. | הספרייה מאוד שקטה.
upstairs | adv | למעלה / בקומה העליונה | on a higher floor | The bathroom is upstairs. | חדר הרחצה למעלה.
`},
  {
    slug: "a1-clothes", level: "A1", title_en: "Clothes and shopping", title_he: "בגדים וקניות", lines: `
shirt | n | חולצה | a piece of clothing for the top of the body | He's wearing a white shirt. | הוא לובש חולצה לבנה.
shoes | n | נעליים | things you wear on your feet | These shoes are too small. | הנעליים האלה קטנות מדי.
jacket | n | מעיל קצר / ז'קט | a short coat | Take a jacket, it's cold outside. | קח ז'קט, קר בחוץ.
dress | n | שמלה | a piece of clothing for women, top and skirt together | She bought a blue dress. | היא קנתה שמלה כחולה.
pants | n | מכנסיים | clothing for the legs | I need new pants for work. | אני צריך מכנסיים חדשים לעבודה.
size | n | מידה | how big something is | What size are you? | מה המידה שלך?
wear | v | ללבוש | to have clothes on your body | I wear jeans on weekends. | אני לובש ג'ינס בסופי שבוע.
buy | v | לקנות | to get something by paying money | I want to buy a new bag. | אני רוצה לקנות תיק חדש.
pay | v | לשלם | to give money for something | Can I pay by card? | אפשר לשלם בכרטיס?
price | n | מחיר | how much money something costs | The price is fifty shekels. | המחיר הוא חמישים שקלים.
try on | pv | למדוד (בגד) | to put on clothes to see if they fit | Can I try on this jacket? | אפשר למדוד את הז'קט הזה?
store | n | חנות | a place where you buy things | The store opens at nine. | החנות נפתחת בתשע.
`},
  {
    slug: "a1-body", level: "A1", title_en: "Body and feeling well", title_he: "הגוף והרגשה טובה", lines: `
head | n | ראש | the top part of the body | My head hurts. | כואב לי הראש.
hand | n | יד / כף יד | the part at the end of your arm | Wash your hands before you eat. | שטוף ידיים לפני שאתה אוכל.
eye | n | עין | you see with it | She has green eyes. | יש לה עיניים ירוקות.
back | n | גב | the back part of the body | I have pain in my back. | יש לי כאב בגב.
leg | n | רגל | you walk on it | He hurt his leg playing football. | הוא נפגע ברגל במשחק כדורגל.
sick | adj | חולה | not healthy | I'm sick today, so I'm staying home. | אני חולה היום, אז אני נשאר בבית.
healthy | adj | בריא | in good physical condition | Fruit is healthy. | פירות בריאים.
hurt | v | לכאוב / לפגוע | to feel pain; to cause pain | My feet hurt after the walk. | הרגליים שלי כואבות אחרי ההליכה.
doctor | n | רופא | a person who treats sick people | You should see a doctor. | כדאי שתלך לרופא.
medicine | n | תרופה | something you take to get better | Take this medicine twice a day. | קח את התרופה הזו פעמיים ביום.
sleep | v | לישון | to rest with your eyes closed | I sleep eight hours a night. | אני ישן שמונה שעות בלילה.
feel | v | להרגיש | to experience a feeling | I feel much better today. | אני מרגיש הרבה יותר טוב היום.
`},
  {
    slug: "a1-weather", level: "A1", title_en: "Weather and seasons", title_he: "מזג אוויר ועונות", lines: `
hot | adj | חם | very warm | It's very hot in August. | חם מאוד באוגוסט.
cold | adj | קר | not warm | It's cold this morning. | קר הבוקר.
rain | n | גשם | water that falls from the sky | Take an umbrella, there's rain today. | קח מטרייה, יש היום גשם.
sunny | adj | שמשי / שטוף שמש | with a lot of sun | It's a sunny day, let's go to the beach. | זה יום שמשי, בוא נלך לים.
windy | adj | סוער / יש רוח | with a lot of wind | It's too windy to ride a bike. | יש יותר מדי רוח בשביל לרכוב על אופניים.
cloud | n | ענן | a white or gray shape in the sky | There isn't a cloud in the sky. | אין אף ענן בשמיים.
summer | n | קיץ | the hottest season | We go to the beach every summer. | אנחנו הולכים לים כל קיץ.
winter | n | חורף | the coldest season | It rains a lot in winter. | יורד הרבה גשם בחורף.
spring | n | אביב | the season after winter | Flowers grow in spring. | פרחים צומחים באביב.
umbrella | n | מטרייה | you hold it over your head in the rain | Don't forget your umbrella. | אל תשכח את המטרייה שלך.
warm | adj | חמים | a little hot, pleasant | The water is warm today. | המים חמימים היום.
temperature | n | טמפרטורה | how hot or cold it is | The temperature is twenty degrees. | הטמפרטורה היא עשרים מעלות.
`},
  {
    slug: "a1-city", level: "A1", title_en: "Getting around the city", title_he: "להתנייד בעיר", lines: `
bus | n | אוטובוס | a big vehicle that carries many people | I take the bus to work. | אני נוסע לעבודה באוטובוס.
car | n | מכונית | a vehicle with four wheels | My car is in the parking lot. | המכונית שלי בחניון.
street | n | רחוב | a road in a city | I live on a quiet street. | אני גר ברחוב שקט.
corner | n | פינה | the place where two streets meet | The café is on the corner. | בית הקפה נמצא בפינה.
near | prep | ליד / קרוב ל | not far from | The hotel is near the beach. | המלון קרוב לים.
far | adj | רחוק | at a great distance | Is the museum far from here? | המוזיאון רחוק מכאן?
right | n | ימין | the opposite of left | Turn right at the bank. | פנה ימינה ליד הבנק.
map | n | מפה | a picture that shows streets and places | Can you show me on the map? | אתה יכול להראות לי על המפה?
walk | v | ללכת ברגל | to move on foot | We walk to school every day. | אנחנו הולכים לבית הספר ברגל כל יום.
park | n | פארק / גן ציבורי | a public garden | Let's meet in the park. | בוא ניפגש בפארק.
bridge | n | גשר | a structure over a river or road | Walk across the bridge. | לך מעבר לגשר.
taxi | n | מונית | a car you pay to take you somewhere | Let's take a taxi to the airport. | בוא ניקח מונית לשדה התעופה.
`},
  {
    slug: "a1-describe", level: "A1", title_en: "Describing people and things", title_he: "לתאר אנשים ודברים", lines: `
tall | adj | גבוה | high, for people | My brother is very tall. | אחי מאוד גבוה.
short | adj | נמוך / קצר | not tall; not long | The movie was short. | הסרט היה קצר.
young | adj | צעיר | not old | She's young but very experienced. | היא צעירה אבל מאוד מנוסה.
old | adj | זקן / ישן | not young; not new | This is an old building. | זה בניין ישן.
beautiful | adj | יפה | very nice to look at | What a beautiful view! | איזה נוף יפה!
funny | adj | מצחיק | making you laugh | My friend is really funny. | החבר שלי ממש מצחיק.
kind | adj | נחמד / אדיב | friendly and helpful | Thank you, you're very kind. | תודה, אתה מאוד אדיב.
happy | adj | שמח | feeling good | I'm happy to see you. | אני שמח לראות אותך.
sad | adj | עצוב | not happy | Why are you sad? | למה אתה עצוב?
easy | adj | קל | not difficult | This exercise is easy. | התרגיל הזה קל.
difficult | adj | קשה | not easy | English grammar can be difficult. | דקדוק אנגלי יכול להיות קשה.
new | adj | חדש | recently made or bought | I have a new phone. | יש לי טלפון חדש.
`},
  {
    slug: "a1-time", level: "A1", title_en: "Time and days", title_he: "זמן וימים", lines: `
today | adv | היום | on this day | I'm busy today. | אני עסוק היום.
tomorrow | adv | מחר | the day after today | See you tomorrow! | נתראה מחר!
yesterday | adv | אתמול | the day before today | I called her yesterday. | התקשרתי אליה אתמול.
morning | n | בוקר | the early part of the day | I drink coffee every morning. | אני שותה קפה כל בוקר.
evening | n | ערב | the end of the day | What are you doing this evening? | מה אתה עושה הערב?
night | n | לילה | the time when it is dark | Good night! | לילה טוב!
hour | n | שעה | sixty minutes | The meeting is one hour long. | הפגישה נמשכת שעה.
minute | n | דקה | sixty seconds | Wait a minute, please. | חכה דקה, בבקשה.
week | n | שבוע | seven days | I go to the gym three times a week. | אני הולך לחדר כושר שלוש פעמים בשבוע.
month | n | חודש | about thirty days | My birthday is next month. | יום ההולדת שלי בחודש הבא.
early | adj | מוקדם | before the usual time | I'm early for the meeting. | הגעתי מוקדם לפגישה.
late | adj | מאוחר / מאחר | after the usual time | Sorry I'm late! | סליחה שאני מאחר!
`},
  {
    slug: "a1-verbs", level: "A1", title_en: "Everyday verbs", title_he: "פעלים יומיומיים", lines: `
go | v | ללכת / לנסוע | to move to a place | I go to the gym after work. | אני הולך לחדר כושר אחרי העבודה.
come | v | לבוא / להגיע | to move toward here | Can you come to my party? | אתה יכול לבוא למסיבה שלי?
eat | v | לאכול | to put food in your mouth | We eat dinner at eight. | אנחנו אוכלים ארוחת ערב בשמונה.
drink | v | לשתות | to take in a liquid | I drink two liters of water a day. | אני שותה שני ליטר מים ביום.
read | v | לקרוא | to look at words and understand them | I read the news every morning. | אני קורא את החדשות כל בוקר.
write | v | לכתוב | to put words on paper or a screen | Please write your name here. | בבקשה כתוב את שמך כאן.
listen | v | להקשיב | to pay attention to sounds | Listen to the teacher. | תקשיב למורה.
speak | v | לדבר | to say words | Do you speak English? | אתה מדבר אנגלית?
open | v | לפתוח | to make something not closed | Can you open the door? | אתה יכול לפתוח את הדלת?
close | v | לסגור | to shut | Please close the window. | בבקשה סגור את החלון.
help | v | לעזור | to make something easier for someone | Can you help me with this? | אתה יכול לעזור לי עם זה?
need | v | להזדקק / צריך | to require something | I need a new laptop. | אני צריך מחשב נייד חדש.
`},
  {
    slug: "a1-places-jobs", level: "A1", title_en: "Places and jobs", title_he: "מקומות ומקצועות", lines: `
teacher | n | מורה | a person who teaches | My teacher is very patient. | המורה שלי מאוד סבלני.
student | n | סטודנט / תלמיד | a person who studies | I'm a student at the university. | אני סטודנט באוניברסיטה.
nurse | n | אחות / אח (רפואי) | a person who cares for patients | The nurse checked my blood pressure. | האחות בדקה לי לחץ דם.
engineer | n | מהנדס | a person who designs machines or systems | She's a software engineer. | היא מהנדסת תוכנה.
waiter | n | מלצר | a person who serves food in a restaurant | The waiter brought the menu. | המלצר הביא את התפריט.
office | n | משרד | a place where people work at desks | Our office is on the fifth floor. | המשרד שלנו בקומה החמישית.
hospital | n | בית חולים | a place where sick people get treatment | He works at a hospital. | הוא עובד בבית חולים.
school | n | בית ספר | a place where children learn | My son goes to school by bus. | הבן שלי נוסע לבית הספר באוטובוס.
bank | n | בנק | a place that keeps money | I need to go to the bank. | אני צריך ללכת לבנק.
supermarket | n | סופרמרקט | a big food store | The supermarket is open until ten. | הסופרמרקט פתוח עד עשר.
pharmacy | n | בית מרקחת | a store that sells medicine | Is there a pharmacy near here? | יש בית מרקחת קרוב לכאן?
restaurant | n | מסעדה | a place where you buy and eat meals | Let's go to an Italian restaurant. | בוא נלך למסעדה איטלקית.
`},
];
