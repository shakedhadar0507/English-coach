"use client";

import { useRouter } from "next/navigation";
import { TopicPicker, type TopicOption } from "@/components/topic-picker";

export function TopicsClient({ topics, initial }: { topics: TopicOption[]; initial: string[] }) {
  const router = useRouter();
  return <TopicPicker topics={topics} initial={initial} onSaved={() => { router.push("/"); router.refresh(); }} />;
}
