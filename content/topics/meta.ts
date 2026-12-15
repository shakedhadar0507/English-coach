/** The practice topics. Slugs are stable ids stored in user_preferences.topics and as `t:<slug>` vocabulary tags. */
export interface TopicMeta { slug: string; he: string; en: string; emoji: string }

export const TOPICS: TopicMeta[] = [
  { slug: "entrepreneurship", he: "יזמות וסטארטאפים", en: "Entrepreneurship & startups", emoji: "🚀" },
  { slug: "fundraising", he: "גיוס הון ומשקיעים", en: "Fundraising & investors", emoji: "💼" },
  { slug: "leadership", he: "ניהול ומנהיגות", en: "Management & leadership", emoji: "🧭" },
  { slug: "sales", he: "מכירות ומשא ומתן", en: "Sales & negotiation", emoji: "🤝" },
  { slug: "marketing", he: "שיווק ומיתוג", en: "Marketing & branding", emoji: "📣" },
  { slug: "personal-finance", he: "כסף ותקציב אישי", en: "Money & personal budget", emoji: "💰" },
  { slug: "investing", he: "השקעות ושוק ההון", en: "Investing & the stock market", emoji: "📈" },
  { slug: "real-estate", he: "נדל״ן", en: "Real estate", emoji: "🏠" },
  { slug: "banking-tax", he: "בנקים, מיסים וחוזים", en: "Banks, taxes & contracts", emoji: "🏦" },
  { slug: "tech-ai", he: "טכנולוגיה ובינה מלאכותית", en: "Technology & AI", emoji: "🤖" },
  { slug: "career", he: "קריירה וראיונות עבודה", en: "Career & job interviews", emoji: "🎯" },
  { slug: "meetings", he: "ישיבות ומצגות", en: "Meetings & presentations", emoji: "📊" },
  { slug: "talks", he: "הרצאות והשראה", en: "Talks & inspiration", emoji: "🎤" },
  { slug: "family", he: "משפחה וזוגיות", en: "Family & relationships", emoji: "👨‍👩‍👧" },
  { slug: "everyday", he: "יום יום ובית", en: "Everyday life & home", emoji: "☀️" },
  { slug: "sports-health", he: "ספורט, ריצה ובריאות", en: "Sports, running & health", emoji: "🏃" },
  { slug: "travel", he: "טיולים ונסיעות עסקים", en: "Travel & business trips", emoji: "✈️" },
  { slug: "food", he: "אוכל ומסעדות", en: "Food & restaurants", emoji: "🍽️" },
  { slug: "emotions", he: "רגשות ואופי", en: "Feelings & character", emoji: "💜" },
  { slug: "economy-news", he: "כלכלה וחדשות", en: "Economy & news", emoji: "📰" },
  { slug: "green-energy", he: "אנרגיה ירוקה ומתחדשת", en: "Green & renewable energy", emoji: "🌱" },
  { slug: "solar", he: "אנרגיה סולארית", en: "Solar energy", emoji: "☀️" },
  { slug: "recycling", he: "מחזור ופסולת", en: "Recycling & waste", emoji: "♻️" },
  { slug: "nature", he: "טבע וסביבה", en: "Nature & environment", emoji: "🌳" },
  { slug: "sustainability", he: "קיימות", en: "Sustainability", emoji: "🌍" },
  { slug: "climate", he: "שינויי אקלים", en: "Climate change", emoji: "🌡️" },
  { slug: "green-business", he: "ניהול ועסקים ירוקים", en: "Green business & management", emoji: "📊" },
  { slug: "electric-transport", he: "תחבורה חשמלית", en: "Electric transport", emoji: "🔌" },
];

export const TOPIC_SLUGS = TOPICS.map((t) => t.slug);
export const topicTag = (slug: string) => `t:${slug}`;
