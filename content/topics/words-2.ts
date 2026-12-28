// Topic word lists, part 2. Format: lemma | pos | Hebrew renderings ("/") | example sentence.
export const WORDS_2: Record<string, string> = {
  "personal-finance": `
money|n|כסף|I try to save money every month.
salary|n|משכורת|My salary goes into the bank on the tenth.
income|n|הכנסה|Her income went up this year.
expense|n|הוצאה|Rent is my biggest expense.
spend|v|להוציא (כסף)|How much do you spend on food?
save|v|לחסוך|We save ten percent of our income.
savings|n|חסכונות|I keep my savings in a separate account.
budget|n|תקציב|We made a monthly budget.
afford|v|להרשות לעצמו|I can't afford a new car right now.
debt|n|חוב|He paid off all his debt.
loan|n|הלוואה|She took a loan to buy a car.
borrow|v|ללוות (מ־)|Can I borrow fifty shekels?
lend|v|להלוות|My brother lent me some money.
owe|v|להיות חייב|I owe you dinner.
pay|v|לשלם|I pay my bills online.
bill|n|חשבון/חשבונית|The electricity bill was high this month.
rent|n|שכר דירה|Rent in the city keeps rising.
cash|n|מזומן|Do you have any cash?
credit card|col|כרטיס אשראי|I paid with my credit card.
receipt|n|קבלה|Keep the receipt in case you want to return it.
change|n|עודף מקנייה/עודף|Here is your change.
wallet|n|ארנק|I left my wallet at home.
cheap|adj|זול|This phone is cheap but good.
expensive|adj|יקר|Eating out is expensive.
worth|adj|שווה|Is it worth the money?
waste|v|לבזבז|Don't waste money on things you don't need.
cost of living|col|יקר המחיה/עלות המחיה|The cost of living in Israel is high.
emergency fund|col|קרן חירום|An emergency fund covers six months of expenses.
pension|n|פנסיה|Start saving for your pension early.
retirement|n|פרישה|He is planning his retirement.
allowance|n|דמי כיס|The kids get a weekly allowance.
interest|n|ריבית|The loan has high interest.
overdraft|n|משיכת יתר/מינוס|I'm in overdraft again this month.
balance|n|יתרה|Check your account balance.
subscription|n|מנוי|Cancel the subscriptions you don't use.
installment|n|תשלום (בתשלומים)|I bought the TV in twelve installments.
deposit|n|פיקדון/הפקדה|I made a deposit at the bank.
withdraw|v|למשוך (כסף)|I withdrew cash from the ATM.
financial|adj|פיננסי/כלכלי|She gave me good financial advice.
frugal|adj|חסכן|My grandfather was very frugal.
splurge|v|להתפנק בהוצאה|We splurged on a fancy dinner.
bargain|n|מציאה|These shoes were a real bargain.
on sale|ph|במבצע|The jacket is on sale.
price tag|col|תווית מחיר|Look at the price tag before you buy.
make ends meet|id|לגמור את החודש|It's hard to make ends meet with one salary.
pay off|pv|לפרוע/להשתלם|We paid off the loan in three years.
cut back|pv|לצמצם|We need to cut back on eating out.
save up|pv|לחסוך למטרה|I'm saving up for a trip.
broke|adj|מרושש/בלי כסף|I'm broke until payday.
payday|n|יום המשכורת|Payday is on the first of the month.
financial freedom|col|חופש כלכלי|His goal is financial freedom by forty.
spending habits|col|הרגלי צריכה|Track your spending habits for a month.
`,
  investing: `
stock|n|מניה|She bought Apple stock ten years ago.
stock market|col|שוק ההון/הבורסה|The stock market fell today.
share price|col|מחיר המניה|The share price went up five percent.
investor|n|משקיע/משקיעה|Long-term investors ignore daily news.
portfolio|n|תיק השקעות|Diversify your portfolio.
diversify|v|לפזר (השקעות)|It's smart to diversify your investments.
index fund|col|קרן מחקה מדד|Index funds have low fees.
ETF|n|תעודת סל|I invest in an ETF every month.
bond|n|אגרת חוב/אג״ח|Bonds are safer than stocks.
dividend|n|דיבידנד|The company pays a dividend every quarter.
return|n|תשואה|The average return was seven percent.
yield|n|תשואה (שנתית)|The bond has a yield of four percent.
risk|n|סיכון|Higher return usually means higher risk.
volatile|adj|תנודתי|Crypto is very volatile.
volatility|n|תנודתיות|Volatility scares new investors.
bull market|col|שוק עולה|We are in a bull market.
bear market|col|שוק יורד|Many people sell during a bear market.
crash|n|קריסה|The crash of 2008 hurt millions of people.
recession|n|מיתון|Experts are afraid of a recession.
inflation|n|אינפלציה|Inflation reduces the value of cash.
compound interest|col|ריבית דריבית|Compound interest is the eighth wonder of the world.
asset|n|נכס|Real estate is a popular asset.
liability|n|התחייבות/חבות|A car loan is a liability.
broker|n|ברוקר/מתווך|My broker charges a small fee.
fee|n|עמלה/דמי ניהול|Check the fees before you invest.
trade|v|לסחור|He trades stocks every day.
trader|n|סוחר/טריידר|Day traders take big risks.
buy low, sell high|id|לקנות בזול ולמכור ביוקר|Everyone wants to buy low and sell high.
long term|col|טווח ארוך|Invest for the long term.
short term|col|טווח קצר|Prices are hard to predict in the short term.
gain|n|רווח|He made a big gain on the sale.
capital gain|col|רווח הון|You pay tax on capital gains.
crypto|n|קריפטו|She invested a little in crypto.
currency|n|מטבע|The dollar is a strong currency.
exchange rate|col|שער חליפין|The exchange rate changed this week.
commodity|n|סחורה/סחורה גולמית|Gold is a commodity.
gold|n|זהב|People buy gold in times of crisis.
fund manager|col|מנהל קרן|The fund manager beat the market.
analyst|n|אנליסט|Analysts expect strong results.
earnings|n|רווחים|The company reported record earnings.
quarter|n|רבעון|Sales rose in the third quarter.
forecast|v|לחזות|It's impossible to forecast the market.
speculation|n|ספקולציה|That price is pure speculation.
bubble|n|בועה|Some say tech stocks are a bubble.
undervalued|adj|מתומחר בחסר|The stock looks undervalued.
overvalued|adj|מתומחר ביתר|Many analysts think the market is overvalued.
wealth|n|עושר|Wealth is built slowly.
passive income|col|הכנסה פסיבית|Dividends give me passive income.
net worth|col|שווי נקי|His net worth is over a million dollars.
rebalance|v|לאזן מחדש|Rebalance your portfolio once a year.
time in the market|id|להישאר מושקע לאורך זמן|Time in the market beats timing the market.
`,
  "real-estate": `
real estate|col|נדל״ן|He invests in real estate.
property|n|נכס|They own three properties.
apartment|n|דירה|We bought a small apartment in Haifa.
house|n|בית|They live in a house with a garden.
mortgage|n|משכנתא|We took a thirty-year mortgage.
down payment|col|הון עצמי/מקדמה|We need a down payment of twenty-five percent.
landlord|n|בעל הבית/משכיר|The landlord raised the rent.
tenant|n|שוכר/שוכרת|The tenant always pays on time.
rent|v|לשכור/להשכיר|We rent an apartment near the beach.
lease|n|חוזה שכירות|The lease ends in August.
buyer|n|קונה|The buyer asked for a lower price.
seller|n|מוכר/מוכרת|The seller accepted our offer.
real estate agent|col|מתווך/מתווכת|Our real estate agent found us a great place.
neighborhood|n|שכונה|It's a quiet neighborhood.
location|n|מיקום|Location is everything in real estate.
square meter|col|מטר רבוע|The price is forty thousand shekels per square meter.
bedroom|n|חדר שינה|We need three bedrooms.
balcony|n|מרפסת|The apartment has a big balcony.
parking spot|col|חניה|Does it come with a parking spot?
elevator|n|מעלית|The building has no elevator.
floor|n|קומה|We live on the fourth floor.
building|n|בניין|The building is fifty years old.
renovation|n|שיפוץ|The renovation took six months.
renovate|v|לשפץ|We want to renovate the kitchen.
contractor|n|קבלן|The contractor finished on time.
developer|n|יזם נדל״ן|The developer is building two towers.
construction|n|בנייה|Construction starts next year.
appraisal|n|שמאות/הערכת שווי|The bank asked for an appraisal.
appraiser|n|שמאי|The appraiser visited the apartment.
value|n|ערך/שווי|The value of the house doubled.
appreciate|v|לעלות בערכו|Property in this area appreciates fast.
rental income|col|הכנסה משכירות|The rental income covers the mortgage.
investment property|col|דירה להשקעה|They bought an investment property up north.
listing|n|מודעת מכירה/נכס מפורסם|I saw the listing online.
viewing|n|סיור בנכס/צפייה|We have a viewing at five.
move in|pv|לעבור לגור|We move in next week.
move out|pv|לעזוב דירה|The tenants moved out yesterday.
furnished|adj|מרוהט|It's a furnished apartment.
spacious|adj|מרווח|The living room is very spacious.
utilities|n|חשבונות (מים, חשמל)|Rent doesn't include utilities.
property tax|col|ארנונה|Property tax is paid every two months.
deed|n|שטר/נסח טאבו|Check the deed before you sign.
lawyer|n|עורך דין/עורכת דין|You need a lawyer to buy a house.
supply|n|היצע|There's not enough supply of new homes.
demand|n|ביקוש|Demand for apartments is high.
housing market|col|שוק הדיור|The housing market is cooling down.
interest rate|col|שיעור ריבית|Higher interest rates make mortgages expensive.
first-time buyer|col|רוכש דירה ראשונה|There are benefits for first-time buyers.
plot of land|col|מגרש|They bought a plot of land.
commercial|adj|מסחרי|They invest in commercial buildings.
residential|adj|למגורים|This is a residential area.
roommate|n|שותף לדירה|I live with two roommates.
`,
  "banking-tax": `
bank|n|בנק|I opened an account at a new bank.
account|n|חשבון|I have a checking account and a savings account.
bank account|col|חשבון בנק|Transfer the money to my bank account.
transfer|n|העברה|The bank transfer arrived today.
transfer|v|להעביר|I transferred the rent this morning.
ATM|n|כספומט|Is there an ATM nearby?
fee|n|עמלה|The bank charges a monthly fee.
statement|n|דף חשבון|Check your bank statement every month.
branch|n|סניף|The branch closes at one.
teller|n|פקיד בנק|The teller helped me with the form.
tax|n|מס|We pay a lot of tax.
income tax|col|מס הכנסה|Income tax depends on your salary.
VAT|n|מע״מ|The price includes VAT.
tax return|col|דוח שנתי למס/החזר מס|I filed my tax return in April.
refund|n|החזר|I got a tax refund this year.
deduction|n|ניכוי|Donations are a tax deduction.
accountant|n|רואה חשבון|My accountant handles my taxes.
invoice|n|חשבונית|Send me an invoice for the work.
self-employed|adj|עצמאי|I'm self-employed since last year.
freelancer|n|פרילנסר/עצמאי|Freelancers must pay their own pension.
contract|n|חוזה|Read the contract carefully.
clause|n|סעיף|There is a clause about cancellation.
sign|v|לחתום|Both sides must sign the contract.
signature|n|חתימה|We need your signature here.
terms and conditions|col|תנאים והגבלות|Nobody reads the terms and conditions.
fine print|id|האותיות הקטנות|Always read the fine print.
agreement|n|הסכם|We have a written agreement.
legal|adj|חוקי/משפטי|Is this legal?
illegal|adj|לא חוקי|Selling without a license is illegal.
law|n|חוק|The law changed last year.
lawsuit|n|תביעה|They filed a lawsuit against the company.
sue|v|לתבוע|He threatened to sue us.
liability|n|אחריות משפטית|The company has limited liability.
penalty|n|קנס|There is a penalty for late payment.
fine|n|קנס|I got a parking fine.
deadline|n|מועד אחרון|The tax deadline is next week.
document|n|מסמך|Bring all your documents.
form|n|טופס|Fill out this form, please.
ID|n|תעודת זהות|Can I see your ID?
loan|n|הלוואה|The bank approved the loan.
credit score|col|דירוג אשראי|A good credit score helps you get a loan.
interest rate|col|שיעור ריבית|The interest rate is three percent.
collateral|n|בטוחה/ערבות|The house is collateral for the loan.
guarantor|n|ערב להלוואה/ערב|My father signed as a guarantor.
insurance|n|ביטוח|Do you have health insurance?
policy|n|פוליסה|The insurance policy covers theft.
claim|n|תביעה (ביטוח)|I filed an insurance claim after the accident.
premium|n|פרמיה|The premium went up this year.
power of attorney|col|ייפוי כוח|She gave her son power of attorney.
notary|n|נוטריון|We signed in front of a notary.
breach of contract|col|הפרת חוזה|Not paying is a breach of contract.
terminate|v|לבטל/לסיים|Either side can terminate the agreement.
`,
  "tech-ai": `
technology|n|טכנולוגיה|Technology changes every year.
artificial intelligence|col|בינה מלאכותית|Artificial intelligence is changing every industry.
AI|n|בינה מלאכותית|We use AI to answer customer questions.
algorithm|n|אלגוריתם|The algorithm decides what you see.
data|n|נתונים/מידע|We collect data to improve the app.
software|n|תוכנה|They develop software for banks.
hardware|n|חומרה|The company makes hardware for cars.
app|n|אפליקציה|Download the app from the store.
developer|n|מפתח תוכנה/מפתח/מפתחת|We are hiring a senior developer.
code|n|קוד|She writes clean code.
programming|n|תכנות|Programming is a useful skill.
bug|n|באג|We found a bug in the payment page.
fix|v|לתקן|The team fixed the bug in an hour.
update|n|עדכון|Install the latest update.
feature|n|פיצ׳ר/תכונה|The new feature saves time.
user interface|col|ממשק משתמש|The user interface is very simple.
cloud|n|ענן|All our files are in the cloud.
server|n|שרת|The server went down for an hour.
database|n|מסד נתונים|The data is stored in a database.
network|n|רשת|The network is slow today.
security|n|אבטחה|Security is our top priority.
privacy|n|פרטיות|Users care about their privacy.
password|n|סיסמה|Choose a strong password.
hack|v|לפרוץ|Someone hacked the website.
cyber attack|col|מתקפת סייבר|The bank suffered a cyber attack.
encryption|n|הצפנה|Messages are protected with encryption.
device|n|מכשיר|The app works on every device.
screen|n|מסך|My phone screen is broken.
download|v|להוריד|Download the file to your computer.
upload|v|להעלות|Upload your photo here.
online|adj|מקוון/אונליין|Most of our sales are online.
platform|n|פלטפורמה|The platform connects drivers and passengers.
automation|n|אוטומציה|Automation saves us hours every week.
automate|v|להפוך לאוטומטי|We automated the reports.
machine learning|col|למידת מכונה|Machine learning helps detect fraud.
model|n|מודל|The model was trained on millions of texts.
chatbot|n|צ׳טבוט|The chatbot answers simple questions.
prompt|n|הנחיה/פרומפט|Write a clear prompt for the AI.
robot|n|רובוט|Robots work in the factory.
digital|adj|דיגיטלי|Everything is digital now.
innovation|n|חדשנות|Innovation drives the tech industry.
tool|n|כלי|This tool helps us work faster.
integration|n|אינטגרציה/שילוב|The integration with Gmail works well.
reliable|adj|אמין|The system is very reliable.
user-friendly|adj|ידידותי למשתמש|The app is user-friendly.
crash|v|לקרוס|The app crashed when I opened it.
backup|n|גיבוי|Always keep a backup of your files.
offline|adv|במצב לא מקוון/אופליין|The app also works offline.
wireless|adj|אלחוטי|I use wireless headphones.
chip|n|שבב|Israel designs advanced chips.
tech company|col|חברת הייטק|He works at a tech company.
open source|col|קוד פתוח|The project is open source.
`,
};
