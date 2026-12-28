// Topic word lists, part 1. One entry per line: lemma | pos | Hebrew renderings (separated by "/") | example sentence.
// pos codes: n noun, v verb, adj adjective, adv adverb, ph phrase, pv phrasal verb, id idiom, col collocation.
export const WORDS_1: Record<string, string> = {
  entrepreneurship: `
entrepreneur|n|יזם/יזמית|She became an entrepreneur after ten years in a big company.
startup|n|סטארטאפ/חברת הזנק|Their startup has only six employees.
founder|n|מייסד/מייסדת|The founder still writes code every day.
co-founder|n|שותף מייסד/שותפה מייסדת|I met my co-founder at university.
idea|n|רעיון|Every company starts with a simple idea.
problem|n|בעיה|Great startups solve a real problem.
solution|n|פתרון|Our app is a cheaper solution for small shops.
product|n|מוצר|We launched the product in March.
prototype|n|אב טיפוס|We built a prototype in two weeks.
launch|v|להשיק|They plan to launch the app next month.
market|n|שוק|The market for electric bikes is growing fast.
customer|n|לקוח/לקוחה|Talk to your customer before you build anything.
user|n|משתמש/משתמשת|We have ten thousand active users.
feedback|n|משוב/פידבק|Early feedback helped us fix the design.
growth|n|צמיחה|Growth was slow in the first year.
scale|v|להתרחב/לגדול|It is hard to scale a business without good people.
risk|n|סיכון|Every new business involves risk.
failure|n|כישלון|Failure is part of the learning process.
success|n|הצלחה|Their success came after many mistakes.
vision|n|חזון|The founder shared her vision with the team.
mission|n|משימה/ייעוד|Our mission is to make education accessible.
competitor|n|מתחרה|Our main competitor raised its prices.
competition|n|תחרות|Competition in this market is very strong.
advantage|n|יתרון|Speed is our biggest advantage.
business model|col|מודל עסקי|Their business model is based on subscriptions.
revenue|n|הכנסות|Revenue doubled this year.
profit|n|רווח|The company made a profit for the first time.
loss|n|הפסד|We had a small loss last quarter.
cost|n|עלות|We need to reduce our costs.
pivot|v|לשנות כיוון|They decided to pivot to a new market.
team|n|צוות|A strong team matters more than the idea.
hire|v|לגייס/להעסיק|We need to hire two developers.
build|v|לבנות|It took a year to build the first version.
opportunity|n|הזדמנות|This is a huge opportunity for us.
challenge|n|אתגר|Finding customers is the biggest challenge.
goal|n|מטרה/יעד|Our goal is one thousand users by June.
strategy|n|אסטרטגיה|We need a clear strategy for next year.
plan|n|תוכנית|Do you have a business plan?
deadline|n|מועד אחרון/דדליין|The deadline for the demo is Friday.
partner|n|שותף/שותפה|We are looking for a business partner.
partnership|n|שותפות|The partnership helped both companies grow.
innovation|n|חדשנות|Israel is known for innovation.
innovative|adj|חדשני|They have an innovative approach to banking.
disrupt|v|לשבש/לחולל מהפכה|Uber disrupted the taxi industry.
bootstrap|v|לממן בעצמו|They bootstrapped the company for two years.
burnout|n|שחיקה|Founders often suffer from burnout.
traction|n|אחיזה בשוק/טרקשן|Investors want to see traction before they invest.
niche|n|נישה|They focus on a small niche market.
side project|col|פרויקט צדדי|The company started as a side project.
take a risk|col|לקחת סיכון|You have to take a risk to build something big.
from scratch|id|מאפס|We built everything from scratch.
early stage|col|שלב מוקדם|The company is still at an early stage.
`,
  fundraising: `
investor|n|משקיע/משקיעה|The investor asked about our monthly growth.
investment|n|השקעה|The investment will help us hire more people.
invest|v|להשקיע|They invested two million dollars in the company.
fundraising|n|גיוס כספים/גיוס הון|Fundraising took us almost six months.
raise|v|לגייס כסף/לגייס|We want to raise a seed round this year.
funding|n|מימון|The startup is looking for funding.
round|n|סבב|They closed a round of five million dollars.
seed round|col|סבב סיד|Our seed round was led by a local fund.
venture capital|col|הון סיכון|Venture capital firms invest in risky companies.
angel investor|col|משקיע אנג׳ל|An angel investor gave us our first check.
fund|n|קרן|The fund invests only in health startups.
valuation|n|שווי/הערכת שווי|The company's valuation is fifty million dollars.
equity|n|הון עצמי/מניות|The investor got ten percent equity.
share|n|מניה/נתח|Each founder owns a third of the shares.
stake|n|אחזקה/נתח|They sold a minority stake in the company.
shareholder|n|בעל מניות|The shareholders approved the deal.
pitch|n|הצגה/פיץ׳|She gave a great pitch to the investors.
pitch deck|col|מצגת משקיעים|Send me your pitch deck before the meeting.
term sheet|col|מזכר הבנות|We signed the term sheet last week.
due diligence|col|בדיקת נאותות|Due diligence can take a few weeks.
dilution|n|דילול|The founders were worried about dilution.
exit|n|אקזיט/מימוש|The exit made the early employees rich.
acquisition|n|רכישה|The acquisition was announced on Monday.
acquire|v|לרכוש|Google acquired the startup for one billion dollars.
merger|n|מיזוג|The merger created the largest bank in the country.
IPO|n|הנפקה|The company is preparing for an IPO.
unicorn|n|חד קרן|A unicorn is a startup worth over one billion dollars.
burn rate|col|קצב שריפת מזומנים|Our burn rate is too high.
runway|n|מסלול/זמן עד שנגמר הכסף|We have twelve months of runway.
cash flow|col|תזרים מזומנים|Positive cash flow keeps the company alive.
return|n|תשואה|Investors expect a high return.
portfolio|n|תיק השקעות/פורטפוליו|The fund has thirty companies in its portfolio.
board|n|דירקטוריון|The board meets every three months.
board member|col|חבר דירקטוריון|She joined as an independent board member.
commitment|n|התחייבות|We got a commitment from two investors.
close a deal|col|לסגור עסקה|It took months to close the deal.
negotiate|v|לנהל משא ומתן|They negotiated a better valuation.
lead investor|col|משקיע מוביל|The lead investor sets the terms.
convertible note|col|הלוואה המירה|We raised money with a convertible note.
milestone|n|אבן דרך|Each milestone unlocks more funding.
metrics|n|מדדים|Investors look closely at your metrics.
forecast|n|תחזית|The forecast shows profit in two years.
projection|n|הערכה/תחזית|Their revenue projection was too optimistic.
capital|n|הון|We need more capital to grow.
grant|n|מענק|We received a government grant for research.
crowdfunding|n|מימון המונים|They funded the product through crowdfunding.
bridge round|col|סבב גישור|A bridge round gave us six more months.
oversubscribed|adj|ביקוש יתר|The round was oversubscribed.
skin in the game|id|שותפות בסיכון|Investors like founders with skin in the game.
check|n|צ׳ק/השקעה|He wrote a small check in our first round.
cap table|col|טבלת הון|Keep your cap table clean and simple.
`,
  leadership: `
leader|n|מנהיג/מנהיגה|A good leader listens before speaking.
leadership|n|מנהיגות|Leadership is about responsibility, not titles.
manager|n|מנהל/מנהלת|My manager gives clear feedback.
manage|v|לנהל|She manages a team of twelve people.
management|n|הנהלה/ניהול|Management announced a new policy.
CEO|n|מנכ״ל|The CEO spoke to all employees.
employee|n|עובד/עובדת|The company has two hundred employees.
staff|n|צוות/סגל|The staff were happy with the new office.
delegate|v|להאציל סמכויות|Good managers know how to delegate.
responsibility|n|אחריות|It is my responsibility to finish this.
accountable|adj|אחראי/נושא באחריות|Each team is accountable for its results.
decision|n|החלטה|We made a quick decision.
decide|v|להחליט|We have to decide by tomorrow.
priority|n|עדיפות/סדר עדיפויות|Customer safety is our top priority.
prioritize|v|לתעדף|You need to prioritize the important tasks.
motivate|v|להניע/לתת מוטיבציה|He knows how to motivate people.
motivation|n|מוטיבציה|Her motivation comes from the mission.
inspire|v|לעורר השראה|Great leaders inspire others.
trust|n|אמון|Trust takes years to build.
respect|n|כבוד|She earned the respect of her team.
culture|n|תרבות ארגונית/תרבות|The company culture is open and friendly.
values|n|ערכים|Our values guide every decision.
goal setting|col|הצבת יעדים|Goal setting is part of every review.
performance|n|ביצועים|Her performance this year was excellent.
promotion|n|קידום|He got a promotion after two years.
promote|v|לקדם|They promoted her to team lead.
fire|v|לפטר|They had to fire three people.
layoff|n|פיטורים|The layoffs affected the whole industry.
resign|v|להתפטר|He resigned after ten years.
conflict|n|סכסוך/קונפליקט|The manager helped solve the conflict.
communication|n|תקשורת|Clear communication prevents mistakes.
transparency|n|שקיפות|Transparency builds trust.
empower|v|להעצים|We empower employees to make decisions.
mentor|n|מנטור/חונך|My mentor helped me grow as a manager.
coach|v|לאמן/להדריך|She coaches new managers.
initiative|n|יוזמה|He took the initiative and fixed the problem.
efficient|adj|יעיל|The new process is more efficient.
productivity|n|פרודוקטיביות/תפוקה|Productivity went up after the change.
burn out|pv|להישחק|Many managers burn out after a few years.
step up|pv|להתייצב/לקחת אחריות|She stepped up when the manager left.
lead by example|id|להוביל בדוגמה אישית|A manager should lead by example.
in charge of|ph|אחראי על|Who is in charge of this project?
report to|pv|לדווח ל־/להיות כפוף ל־|I report to the head of sales.
team player|col|שחקן צוות|We are looking for a team player.
feedback session|col|שיחת משוב|We have a feedback session every month.
long-term|adj|ארוך טווח|We need a long-term plan.
short-term|adj|קצר טווח|This is only a short-term solution.
challenge|v|לאתגר|A good manager challenges the team.
recognize|v|להכיר בהישג/להוקיר|Recognize people when they do great work.
ownership|n|בעלות/לקיחת אחריות|We want people to take ownership of their work.
vision statement|col|הצהרת חזון|Every employee knows our vision statement.
hierarchy|n|היררכיה|The company has a flat hierarchy.
`,
  sales: `
sales|n|מכירות|Sales grew by twenty percent.
sell|v|למכור|We sell software to hospitals.
buy|v|לקנות|Customers buy when they trust you.
salesperson|n|איש מכירות/אשת מכירות|Our best salesperson closed five deals this month.
deal|n|עסקה|We closed a big deal yesterday.
price|n|מחיר|The price includes support.
discount|n|הנחה|We can offer a ten percent discount.
offer|n|הצעה|They accepted our offer.
proposal|n|הצעה מסודרת/הצעת מחיר|Send them a proposal by Monday.
quote|n|הצעת מחיר|Can you send me a quote?
client|n|לקוח/לקוחה|The client asked for a demo.
lead|n|ליד/לקוח פוטנציאלי|We got fifty new leads from the event.
prospect|n|לקוח פוטנציאלי|Call every prospect within a day.
pipeline|n|צנרת מכירות/פייפליין|Our sales pipeline looks strong this quarter.
cold call|col|שיחה קרה|I made thirty cold calls today.
follow up|pv|לעקוב/לחזור אל|Follow up with the client after the meeting.
objection|n|התנגדות|Price is the most common objection.
convince|v|לשכנע|It took a while to convince him.
persuade|v|לשכנע|She persuaded them to sign the contract.
negotiation|n|משא ומתן|The negotiation lasted three hours.
bargain|v|להתמקח|In the market you can bargain.
compromise|n|פשרה|We reached a compromise.
agreement|n|הסכם|Both sides signed the agreement.
contract|n|חוזה|The contract is for two years.
sign|v|לחתום|Please sign here.
terms|n|תנאים|We agreed on the terms.
commission|n|עמלה|Salespeople earn a commission on every deal.
target|n|יעד|I reached my sales target early.
quota|n|מכסה חודשית/מכסה|The monthly quota is twenty deals.
close|v|לסגור|We need to close this deal before the end of the month.
demo|n|הדגמה|The demo convinced them.
value|n|ערך|Focus on the value, not the price.
benefit|n|תועלת/יתרון|Explain the benefits clearly.
feature|n|תכונה/פיצ׳ר|This feature saves time.
upsell|v|למכור מוצר משלים|We upsell premium plans to happy customers.
retention|n|שימור לקוחות|Retention is cheaper than finding new customers.
churn|n|נטישת לקוחות|Our churn rate dropped this year.
loyal|adj|נאמן|Loyal customers bring new customers.
satisfied|adj|מרוצה|The client was very satisfied.
complaint|n|תלונה|We answer every complaint within a day.
refund|n|החזר כספי|The customer asked for a refund.
warranty|n|אחריות (למוצר)|The laptop has a two-year warranty.
budget|n|תקציב|What is your budget for this project?
decision maker|col|מקבל החלטות|Talk directly to the decision maker.
walk away|pv|לוותר ולעזוב|Be ready to walk away from a bad deal.
win-win|adj|משתלם לשני הצדדים|We want a win-win agreement.
deal breaker|col|קו אדום/שובר עסקה|The long contract was a deal breaker.
counteroffer|n|הצעה נגדית|They made a counteroffer.
leverage|n|כוח מיקוח/מנוף|We have more leverage now.
bottom line|id|השורה התחתונה|The bottom line is that we need more sales.
on the same page|id|מתואמים/באותו ראש|Let's make sure we are on the same page.
`,
  marketing: `
marketing|n|שיווק|We spend most of our budget on marketing.
brand|n|מותג|Nike is a global brand.
branding|n|מיתוג|Good branding makes you memorable.
advertise|v|לפרסם|They advertise on Instagram.
advertisement|n|פרסומת/מודעה|I saw an advertisement on TV.
campaign|n|קמפיין|The campaign reached a million people.
audience|n|קהל|Know your audience.
target audience|col|קהל יעד|Our target audience is young parents.
awareness|n|מודעות (ערנות לנושא)|The campaign raised brand awareness.
content|n|תוכן|We publish new content every week.
social media|col|רשתות חברתיות|Most of our customers find us on social media.
influencer|n|משפיען/משפיענית|They paid an influencer to promote the product.
followers|n|עוקבים|Her account has fifty thousand followers.
engagement|n|מעורבות|The video had very high engagement.
reach|n|חשיפה/תפוצה|The post had a reach of two hundred thousand.
viral|adj|ויראלי|The video went viral overnight.
slogan|n|סלוגן/סיסמה|"Just do it" is a famous slogan.
logo|n|לוגו/סמליל|They changed their logo last year.
message|n|מסר|Keep the message simple.
storytelling|n|סיפור סיפורים/סטוריטלינג|Storytelling makes ads more emotional.
promote|v|לקדם|We promote the product online.
promotion|n|מבצע/קידום מכירות|There is a special promotion this week.
positioning|n|מיצוב|Their positioning is premium and simple.
segment|n|פלח|This segment buys more online.
survey|n|סקר|We sent a survey to our users.
research|n|מחקר|Market research showed strong demand.
trend|n|מגמה/טרנד|Short videos are the biggest trend now.
conversion|n|המרה|The new page improved conversion.
click|n|הקלקה|The ad got two thousand clicks.
landing page|col|דף נחיתה|Send the traffic to a landing page.
newsletter|n|ניוזלטר/עלון|Sign up for our weekly newsletter.
launch|n|השקה|The product launch was a big success.
competitive|adj|תחרותי|It is a very competitive industry.
unique|adj|ייחודי|What makes your product unique?
reputation|n|מוניטין|Their reputation is excellent.
word of mouth|id|פה לאוזן|Most customers come through word of mouth.
loyalty|n|נאמנות|Loyalty programs bring customers back.
testimonial|n|המלצה|Add customer testimonials to the website.
review|n|ביקורת/חוות דעת|The restaurant has great reviews.
rating|n|דירוג|The app has a rating of 4.8.
packaging|n|אריזה|The packaging is beautiful.
visibility|n|נראות|We want more visibility online.
budget|v|לתקצב|We budgeted ten thousand dollars for ads.
analytics|n|ניתוח נתונים/אנליטיקס|Analytics show where users leave the site.
headline|n|כותרת|Write a short and clear headline.
call to action|col|קריאה לפעולה|Every page needs a clear call to action.
go-to-market|adj|יציאה לשוק|We need a go-to-market strategy.
eye-catching|adj|מושך את העין|The poster is very eye-catching.
stand out|pv|לבלוט|You need to stand out from the competition.
spread the word|id|להפיץ את הבשורה|Please help us spread the word.
customer journey|col|מסע הלקוח|Map the whole customer journey.
`,
};
