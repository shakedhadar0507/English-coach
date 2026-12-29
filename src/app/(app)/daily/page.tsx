import { redirect } from "next/navigation";
import { requireUser } from "@/lib/server/session";
import { withUser } from "@/lib/server/db";
import { getPreferences } from "@/lib/server/repo/user";
import { getDaily } from "@/lib/server/services/daily";
import { homeStats } from "@/lib/server/services/stats";
import { transcribeAvailable } from "@/lib/ai/transcribe";
import { getT } from "@/lib/server/locale";
import { EmptyState, ButtonLink } from "@/components/ui";
import { DailyRunner } from "./daily-runner";

export const dynamic = "force-dynamic";

export default async function DailyPage() {
  const user = await requireUser();
  const { t } = await getT();
  const [daily, prefs, stats] = await Promise.all([getDaily(user.id), withUser(user.id, getPreferences), homeStats(user.id)]);
  if (!daily.topics.length) redirect("/topics");
  if (!daily.words.length) {
    return (
      <EmptyState title={t.daily.noWords}>
        <ButtonLink href="/topics">{t.topics.edit}</ButtonLink>
      </EmptyState>
    );
  }
  return (
    <DailyRunner words={daily.words} doneStages={daily.stages} skippedStages={daily.skipped} accent={prefs.accent} rate={prefs.voice_rate}
      speechFallback={transcribeAvailable()} streak={stats.streak.current} />
  );
}
