import { Suspense } from "react";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/top-bar";
import { NavProgress } from "@/components/nav-progress";
import { WordPopover } from "@/components/tap-text";
import { AppNav } from "@/components/app-nav";
import { OfflineBanner } from "@/components/offline-banner";
import { FeedbackButton } from "@/components/feedback-button";
import { requireUser } from "@/lib/server/session";
import { withUser } from "@/lib/server/db";
import { getProfile } from "@/lib/server/repo/user";
import { vapidPublicKey } from "@/lib/server/push";
import { PushSync } from "@/components/push-sync";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  const profile = await withUser(user.id, getProfile);
  if (!profile.onboarded_at) redirect("/onboarding");
  const publicKey = await vapidPublicKey().catch(() => null);

  return (
    <div className="min-h-dvh">
      <AppNav />
      <div className="md:ps-60">
        <TopBar />
        <OfflineBanner />
        <main id="main" className="mx-auto max-w-3xl px-4 pt-2 pb-28 md:pt-8 md:pb-12">{children}</main>
      </div>
      <FeedbackButton />
      <WordPopover />
      <PushSync publicKey={publicKey} />
      <Suspense fallback={null}><NavProgress /></Suspense>
    </div>
  );
}
