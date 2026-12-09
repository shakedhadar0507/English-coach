import { redirect } from "next/navigation";
import { requireUser } from "@/lib/server/session";
import { withUser } from "@/lib/server/db";
import { getProfile } from "@/lib/server/repo/user";
import { getTopics } from "@/lib/server/services/daily";
import { topicOptions } from "@/lib/server/services/topics";
import { OnboardingWizard } from "./wizard";
import { FeedbackButton } from "@/components/feedback-button";

export default async function OnboardingPage() {
  const user = await requireUser();
  const profile = await withUser(user.id, getProfile);
  if (profile.onboarded_at) redirect("/");
  const [topics, picked] = await Promise.all([topicOptions(user.id), getTopics(user.id)]);
  return (
    <main className="mx-auto max-w-xl px-4 py-8 pb-28 min-h-dvh safe-top">
      <FeedbackButton />
      <OnboardingWizard topics={topics} initialTopics={picked} hasLevel={!!profile.current_level} />
    </main>
  );
}
