import { requireUser } from "@/lib/server/session";
import { getT } from "@/lib/server/locale";
import { getTopics } from "@/lib/server/services/daily";
import { pickCounts, topicOptions } from "@/lib/server/services/topics";
import { PageHeader } from "@/components/ui";
import { TopicsClient } from "./topics-client";

export default async function TopicsPage() {
  const user = await requireUser();
  const { t } = await getT();
  const [options, picked, picks] = await Promise.all([topicOptions(user.id), getTopics(user.id), pickCounts(user.id)]);
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t.topics.title} subtitle={t.topics.subtitle} />
      <TopicsClient topics={options} initial={picked} picks={picks} />
    </div>
  );
}
