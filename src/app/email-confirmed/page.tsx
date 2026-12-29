import type { Metadata } from "next";
import { getT } from "@/lib/server/locale";
import { ButtonLink, Card, Notice } from "@/components/ui";

export const metadata: Metadata = { title: "Email confirmation", robots: { index: false } };

/** Where the link in the confirmation email lands. Public: it often opens in a browser that isn't signed in. */
export default async function EmailConfirmedPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const failed = !!(await searchParams).error;
  const { t } = await getT();
  return (
    <main className="min-h-dvh flex items-center justify-center px-4 py-10">
      <Card className="w-full max-w-sm p-7 flex flex-col gap-4" data-email-confirmed={!failed}>
        <h1 className="text-2xl font-bold text-center">{t.account.verifyTitle}</h1>
        <Notice tone={failed ? "warning" : "success"}>{failed ? t.account.verifyExpired : t.account.verifyDone}</Notice>
        <ButtonLink href="/" block>{t.account.openApp}</ButtonLink>
      </Card>
    </main>
  );
}
