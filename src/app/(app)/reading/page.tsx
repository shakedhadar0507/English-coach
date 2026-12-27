import Link from "next/link";
import { CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { requireUser } from "@/lib/server/session";
import { getT } from "@/lib/server/locale";
import { completedReadings, getDaily } from "@/lib/server/services/daily";
import { Card, PageHeader, ProgressBar, cn } from "@/components/ui";
import { TOPICS } from "../../../../content/topics/meta";
import { READINGS, type TopicReading } from "../../../../content/topics/readings";

export const dynamic = "force-dynamic";

export default async function ReadingListPage() {
  const user = await requireUser();
  const { t, locale } = await getT();
  const [daily, read] = await Promise.all([getDaily(user.id), completedReadings(user.id)]);
  const isRead = (r: TopicReading) => read.includes(r.slug);
  const finished = READINGS.filter(isRead);
  const mine = READINGS.filter((r) => !isRead(r) && daily.topics.includes(r.topic));
  const others = READINGS.filter((r) => !isRead(r) && !daily.topics.includes(r.topic));
  const progress = t.bonus.progress.replace("{n}", String(finished.length)).replace("{m}", String(READINGS.length));
  const Chevron = locale === "he" ? ChevronLeft : ChevronRight;
  const item = (r: TopicReading) => {
    const tp = TOPICS.find((x) => x.slug === r.topic)!;
    const done = isRead(r);
    return (
      <li key={r.slug}>
        <Link href={`/reading/${r.slug}`} data-reading={r.slug} data-read={done || undefined} className={cn("flex items-center gap-3 rounded-2xl border p-4 active:scale-[0.99] transition-transform", done ? "border-success-brand bg-success-bg" : "border-border bg-card hover:border-blue")}>
          <span className="grid place-items-center h-12 w-12 shrink-0 rounded-2xl bg-blue-bg text-2xl" aria-hidden>{tp.emoji}</span>
          <span className="flex-1 min-w-0">
            <span className="block font-bold truncate" dir="ltr" lang="en">{r.title}</span>
            <span className="block text-sm text-muted truncate">{locale === "he" ? tp.he : tp.en} · {r.questions.length} {t.bonus.questions}</span>
          </span>
          {done ? <CheckCircle2 size={26} className="text-success shrink-0" aria-label={t.bonus.done} /> : <Chevron size={20} className="text-muted" />}
        </Link>
      </li>
    );
  };
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t.bonus.title} subtitle={t.bonus.subtitle} />
      <Card className="flex flex-col gap-2" data-reading-progress={finished.length}>
        <p className="font-bold">{finished.length === READINGS.length ? t.bonus.allRead : progress}</p>
        <ProgressBar value={finished.length / READINGS.length} label={progress} />
      </Card>
      {mine.length > 0 && <section className="flex flex-col gap-2"><h2 className="font-bold">{t.bonus.yourTopics}</h2><ul className="grid grid-cols-1 gap-2.5">{mine.map(item)}</ul></section>}
      {others.length > 0 && <section className="flex flex-col gap-2"><h2 className="font-bold">{t.bonus.otherTopics}</h2><ul className="grid grid-cols-1 gap-2.5">{others.map(item)}</ul></section>}
      {finished.length > 0 && <section className="flex flex-col gap-2"><h2 className="font-bold">{t.bonus.alreadyRead}</h2><ul className="grid grid-cols-1 gap-2.5">{finished.map(item)}</ul></section>}
    </div>
  );
}
