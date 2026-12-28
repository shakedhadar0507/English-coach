import Link from "next/link";
import { BookOpenText, Check, ChevronLeft, ChevronRight, Ear, Flame, Keyboard, ListChecks, Mic, MessagesSquare, RotateCcw, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/server/session";
import { homeStats } from "@/lib/server/services/stats";
import { getDaily, MAX_TOPICS } from "@/lib/server/services/daily";
import { getT } from "@/lib/server/locale";
import { TOPICS } from "../../../content/topics/meta";
import { READINGS } from "../../../content/topics/readings";
import { cn } from "@/components/ui";
import { ReminderCard } from "@/components/reminder-card";
import { mailConfigured } from "@/lib/server/mail";
import { VerifyEmail } from "@/components/verify-email";
import { vapidPublicKey } from "@/lib/server/push";

export const dynamic = "force-dynamic";

const STAGES = [
  { key: "choice", icon: ListChecks, color: "text-primary bg-primary-bg" },
  { key: "listen", icon: Ear, color: "text-blue bg-blue-bg" },
  { key: "write", icon: Keyboard, color: "text-success bg-success-bg" },
  { key: "speak", icon: Mic, color: "text-teal bg-teal-bg" },
] as const;

export default async function HomePage() {
  const user = await requireUser();
  const { t, locale } = await getT();
  const [daily, stats, publicKey] = await Promise.all([getDaily(user.id), homeStats(user.id), vapidPublicKey().catch(() => null)]);
  const hour = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: stats.timezone }).format(new Date()));
  const greeting = hour < 12 ? t.home.greetingMorning : hour < 18 ? t.home.greetingDay : t.home.greetingEvening;
  const Chevron = locale === "he" ? ChevronLeft : ChevronRight;
  const topicMeta = TOPICS.filter((tp) => daily.topics.includes(tp.slug));
  const readingsDone = daily.bonusReadings.length;
  const myReadings = READINGS.filter((r) => daily.topics.includes(r.topic));
  const doneCount = daily.stages.length + daily.skipped.length;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-muted font-medium">{greeting}</p>
          <h1 className="text-2xl font-extrabold">{t.daily.title}</h1>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-card border border-border px-3 py-1.5 font-extrabold" data-streak={stats.streak.current} aria-label={t.daily.streak}>
          <Flame size={20} className={stats.streak.current ? "text-warning" : "text-muted"} /> {stats.streak.current}
        </div>
      </header>

      <ReminderCard publicKey={publicKey} />
      {!user.emailVerified && mailConfigured() && <VerifyEmail email={user.email} />}

      {/* Daily practice hero */}
      <section className="hero-gradient rounded-[1.75rem] p-5 shadow-lg flex flex-col gap-4" data-daily-card>
        {!daily.topics.length ? (
          <>
            <p className="text-lg font-bold">{t.daily.chooseTopics}</p>
            <Link href="/topics" className="rounded-2xl bg-white text-[#4b2fd9] font-extrabold text-center py-3.5 shadow-[0_4px_0_rgba(0,0,0,0.15)] active:translate-y-1 active:shadow-none">{t.topics.title}</Link>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <p className="font-semibold opacity-90">{t.daily.subtitle}</p>
              <span className="text-sm font-bold bg-white/20 rounded-full px-2.5 py-0.5">{doneCount}/4</span>
            </div>
            {daily.words.length > 0 && (
              <ul className="flex flex-wrap gap-1.5" aria-label={t.daily.words}>
                {daily.words.map((w) => (
                  <li key={w.id} className="rounded-full bg-white/15 px-3 py-1 text-sm font-semibold" dir={doneCount ? "ltr" : "rtl"}>{doneCount ? w.lemma : w.he[0]}</li>
                ))}
              </ul>
            )}
            <ol className="grid grid-cols-4 gap-2">
              {STAGES.map(({ key, icon: Icon }) => {
                const isDone = daily.stages.includes(key), isSkipped = daily.skipped.includes(key);
                return (
                  <li key={key} className={cn("flex flex-col items-center gap-1 rounded-2xl py-2", isDone ? "bg-white text-[#15803d]" : isSkipped ? "bg-white/30 border-2 border-dashed border-white/80" : "bg-white/15")} data-stage={key} data-done={isDone || undefined} data-skipped={isSkipped || undefined}>
                    {isDone ? <Check size={20} strokeWidth={3} /> : <Icon size={20} />}
                    <span className="text-xs font-bold">{t.daily.stages[key]}</span>
                    {isSkipped && <span className="text-[11px] leading-none">{t.daily.skippedMark}</span>}
                  </li>
                );
              })}
            </ol>
            {daily.completed ? (
              <>
                <p className="text-center font-extrabold rounded-2xl bg-white/20 py-3">{t.daily.doneTitle}</p>
                {daily.skipped.length > 0 && <Link href="/daily" data-finish-skipped className="text-center text-sm font-bold underline underline-offset-4 py-1">{t.daily.finishSkipped}</Link>}
              </>
            ) : daily.words.length ? (
              <Link href="/daily" data-start-daily className="rounded-2xl bg-white text-[#4b2fd9] font-extrabold text-center py-3.5 text-lg shadow-[0_4px_0_rgba(0,0,0,0.15)] active:translate-y-1 active:shadow-none">
                {doneCount ? t.daily.continue : t.daily.start}
              </Link>
            ) : (
              <p className="text-sm">{t.daily.noWords}</p>
            )}
            <p className="text-xs opacity-80 text-center">{t.daily.streakNote}</p>
          </>
        )}
      </section>

      {topicMeta.length > 0 && (
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">{t.topics.selected.replace("{n}", String(topicMeta.length)).replace("{max}", String(MAX_TOPICS))}</h2>
            <Link href="/topics" className="text-sm font-bold text-primary" data-edit-topics>{t.topics.edit}</Link>
          </div>
          <ul className="flex flex-wrap gap-1.5">
            {topicMeta.map((tp) => <li key={tp.slug} className="rounded-full bg-card border border-border px-3 py-1 text-sm font-medium">{tp.emoji} {locale === "he" ? tp.he : tp.en}</li>)}
          </ul>
        </section>
      )}

      <section className="grid grid-cols-1 gap-3">
        <HomeLink href="/reading" icon={<BookOpenText size={22} />} tone="text-blue bg-blue-bg" title={t.daily.bonusTitle}
          desc={readingsDone ? `${t.bonus.done}: ${readingsDone}` : t.daily.bonusDesc} chevron={<Chevron size={20} />} badge={myReadings.length ? String(myReadings.length) : undefined} />
        <HomeLink href="/practice/vocabulary/review" icon={<RotateCcw size={22} />} tone="text-primary bg-primary-bg" title={t.daily.review}
          desc={t.daily.reviewDue.replace("{n}", String(stats.dueReviews))} chevron={<Chevron size={20} />} />
        <HomeLink href="/speak" icon={<MessagesSquare size={22} />} tone="text-teal bg-teal-bg" title={t.speak.title}
          desc={t.speak.subtitle} chevron={<Chevron size={20} />} />
      </section>
      <p className="text-center text-xs text-muted inline-flex items-center justify-center gap-1"><Sparkles size={14} /> {t.app.tagline}</p>
    </div>
  );
}

function HomeLink({ href, icon, tone, title, desc, chevron, badge }: { href: string; icon: React.ReactNode; tone: string; title: string; desc: string; chevron: React.ReactNode; badge?: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 hover:border-primary active:scale-[0.99] transition-transform">
      <span className={cn("grid place-items-center h-12 w-12 shrink-0 rounded-2xl", tone)}>{icon}</span>
      <span className="flex-1 min-w-0">
        <span className="block font-bold">{title}{badge && <span className="ms-2 text-xs rounded-full bg-surface border border-border px-2 py-0.5 text-muted">{badge}</span>}</span>
        <span className="block text-sm text-muted truncate">{desc}</span>
      </span>
      <span className="text-muted">{chevron}</span>
    </Link>
  );
}
