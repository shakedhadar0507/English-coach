import { notFound } from "next/navigation";
import { requireUser } from "@/lib/server/session";
import { getT } from "@/lib/server/locale";
import { topicWords } from "@/lib/server/services/topics";
import { PageHeader } from "@/components/ui";
import { TOPICS } from "../../../../../content/topics/meta";
import { TopicWords } from "./topic-words";

export default async function TopicWordsPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ then?: string }> }) {
  const user = await requireUser();
  const { t, locale } = await getT();
  const { slug } = await params;
  const { then } = await searchParams;
  const topic = TOPICS.find((x) => x.slug === slug);
  if (!topic) notFound();
  const words = await topicWords(user.id, slug);
  const queue = (then ?? "").split(",").filter((s) => TOPICS.some((x) => x.slug === s));
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={`${topic.emoji} ${locale === "he" ? topic.he : topic.en}`} subtitle={t.topics.wordsSubtitle} />
      <TopicWords slug={slug} words={words} queue={queue} />
    </div>
  );
}
