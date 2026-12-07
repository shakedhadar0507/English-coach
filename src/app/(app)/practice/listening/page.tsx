import Link from "next/link";
import { CheckCircle2, Headphones, PlayCircle } from "lucide-react";
import { requireUser } from "@/lib/server/session";
import { listeningList, videoTalks } from "@/lib/server/services/listening";
import { getT } from "@/lib/server/locale";
import { Badge, Card, PageHeader } from "@/components/ui";

export default async function ListeningListPage() {
  const user = await requireUser();
  const { t, locale } = await getT();
  const [items, talks] = await Promise.all([listeningList(user.id), videoTalks(user.id)]);
  const he = locale === "he";
  return (
    <div>
      <PageHeader title={t.listening.title} subtitle={t.practice.listeningDesc} />
      {talks.length > 0 && (
        <section className="mb-6" data-talks>
          <h2 className="font-bold text-lg">{t.listening.talksTitle}</h2>
          <p className="text-sm text-muted mb-3">{t.listening.talksDesc}</p>
          <Card className="p-0 divide-y divide-border">
            {talks.map((l) => (
              <Link key={l.slug} href={`/lesson/${l.slug}`} className="flex items-center gap-3 px-4 py-3 hover:bg-surface active:bg-surface">
                {l.progress === "completed" ? <CheckCircle2 size={20} className="text-success shrink-0" /> : <PlayCircle size={20} className="text-primary shrink-0" />}
                <span className="flex-1 min-w-0 font-medium">{he ? l.title_he : l.title_en}</span>
                <Badge><span dir="ltr">{l.level}</span></Badge>
              </Link>
            ))}
          </Card>
        </section>
      )}
      <h2 className="font-bold text-lg mb-3">{t.listening.dialoguesTitle}</h2>
      <Card className="p-0 divide-y divide-border">
        {items.map((m) => (
          <Link key={m.slug} href={`/practice/listening/${m.slug}`} className="flex items-center gap-3 px-4 py-3 hover:bg-surface">
            <Headphones size={20} className="text-primary shrink-0" />
            <span className="flex-1 min-w-0">
              <span className="block font-medium">{he ? m.title_he : m.title_en}</span>
              <span className="block text-xs text-muted">{t.accents[m.accent as keyof typeof t.accents]}{m.questions ? ` · ${m.answered}/${m.questions} ${t.listening.questions}` : ""}</span>
            </span>
            <Badge><span dir="ltr">{m.level}</span></Badge>
          </Link>
        ))}
      </Card>
      <p className="text-xs text-muted mt-3">{t.listening.audioSource}</p>
    </div>
  );
}
