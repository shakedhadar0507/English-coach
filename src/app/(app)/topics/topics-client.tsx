"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { TopicPicker, type TopicOption } from "@/components/topic-picker";

export function TopicsClient({ topics, initial, picks }: { topics: TopicOption[]; initial: string[]; picks: Record<string, number> }) {
  const router = useRouter();
  const { t, locale } = useI18n();
  return (
    <div className="flex flex-col gap-6">
      <TopicPicker topics={topics} initial={initial} onSaved={(picked) => {
        // Newly added topics: go straight to choosing their words, one topic after another.
        const added = picked.filter((s) => !initial.includes(s));
        if (added.length) router.push(`/topics/${added[0]}${added.length > 1 ? `?then=${added.slice(1).join(",")}` : ""}`);
        else router.push("/");
        router.refresh();
      }} />
      {initial.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-extrabold">{t.topics.yourTopics}</h2>
          <ul className="grid grid-cols-1 gap-2">
            {initial.map((slug) => {
              const tp = topics.find((x) => x.slug === slug);
              if (!tp) return null;
              return (
                <li key={slug}>
                  <Link href={`/topics/${slug}`} data-topic-words={slug} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 min-w-0">
                    <span className="text-xl" aria-hidden>{tp.emoji}</span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-bold truncate">{locale === "he" ? tp.he : tp.en}</span>
                      <span className="block text-xs text-muted">{picks[slug] ? t.topics.pickedCount.replace("{n}", String(picks[slug])) : t.topics.anyWord}</span>
                    </span>
                    <span className="text-sm font-semibold text-primary">{t.topics.pickWords}</span>
                    <ChevronLeft size={18} className="text-primary ltr:rotate-180" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
