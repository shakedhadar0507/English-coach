import { notFound } from "next/navigation";
import { requireUser } from "@/lib/server/session";
import { withUser } from "@/lib/server/db";
import { getPreferences } from "@/lib/server/repo/user";
import { READINGS } from "../../../../../content/topics/readings";
import { ReadingView } from "./reading-view";

export default async function ReadingPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const reading = READINGS.find((r) => r.slug === slug);
  if (!reading) notFound();
  const prefs = await withUser(user.id, getPreferences);
  return <ReadingView reading={reading} accent={prefs.accent} rate={prefs.voice_rate} />;
}
