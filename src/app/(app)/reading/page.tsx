import Link from "next/link";
import { CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { requireUser } from "@/lib/server/session";
import { getT } from "@/lib/server/locale";
import { getDaily } from "@/lib/server/services/daily";
import { PageHeader } from "@/components/ui";
import { TOPICS } from "../../../../content/topics/meta";
import { READINGS, type TopicReading } from "../../../../content/topics/readings";

export const dynamic = "force-dynamic";

export default async function ReadingListPage() {
  const user = await requireUser();
  const { t, locale } = await getT();
  const daily = await getDaily(user.id);
  const mine = READINGS.filter((r) => daily.topics.includes(r.topic));
  const others = READINGS.filter((r) => !daily.topics.includes(r.topic));
  const Chevron = locale === "he" ? ChevronLeft : ChevronRight;
  const item = (r: TopicReading) => {
    const tp = TOPICS.find((x) => x.slug === r.topic)!;
    const done = daily.bonusReadings.includes(r.slug);
    return (
      <li key={r.slug}>
        <Link href={`/reading/${r.slug}`} data-reading={r.slug} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 hover:border-blue active:scale-[0.99] transition-transform">
          <span className="grid place-items-center h-12 w-12 shrink-0 rounded-2xl bg-blue-bg text-2xl" aria-hidden>{tp.emoji}</span>
          <span className="flex-1 min-w-0">
            <span className="block font-bold truncate" dir="ltr" lang="en">{r.title}</span>
            <span className="block text-sm text-muted truncate">{locale === "he" ? tp.he : tp.en} · {r.questions.length} {t.bonus.questions}</span>
          </span>
          {done ? <CheckCircle2 size={22} className="text-success shrink-0" aria-label={t.bonus.done} /> : <Chevron size={20} className="text-muted" />}
        </Link>
      </li>
    );
  };
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t.bonus.title} subtitle={t.bonus.subtitle} />
      {mine.length > 0 && <section className="flex flex-col gap-2"><h2 className="font-bold">{t.bonus.yourTopics}</h2><ul className="grid grid-cols-1 gap-2.5">{mine.map(item)}</ul></section>}
      <section className="flex flex-col gap-2"><h2 className="font-bold">{t.bonus.otherTopics}</h2><ul className="grid grid-cols-1 gap-2.5">{others.map(item)}</ul></section>
    </div>
  );
}
