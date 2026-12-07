"use client";

import { useState } from "react";
import { PlayCircle, ChevronDown, ChevronUp } from "lucide-react";
import { useI18n } from "@/i18n/client";

export interface ClipInfo { id: string; start?: number; end?: number; speaker: string; title: string; open?: boolean }

/** YouTube's official embedded player (privacy-enhanced domain), English captions on by default. */
export function VideoClip({ clip }: { clip: ClipInfo }) {
  const params = new URLSearchParams({ rel: "0", playsinline: "1", cc_load_policy: "1", cc_lang_pref: "en", hl: "en", modestbranding: "1" });
  if (clip.start) params.set("start", String(clip.start));
  if (clip.end) params.set("end", String(clip.end));
  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative w-full overflow-hidden rounded-2xl bg-black aspect-video shadow-sm">
        <iframe src={`https://www.youtube-nocookie.com/embed/${clip.id}?${params}`} title={`${clip.speaker}: ${clip.title}`} data-video={clip.id}
          className="absolute inset-0 h-full w-full" loading="lazy" referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
      </div>
      <p className="text-sm text-muted" dir="ltr" lang="en">{clip.speaker} · {clip.title}</p>
    </div>
  );
}

/** Collapsed "watch again" player for the questions after the intro. */
export function VideoClipToggle({ clip }: { clip: ClipInfo }) {
  const { t } = useI18n();
  if (clip.open) return <div className="flex flex-col gap-2"><p className="text-sm font-semibold">{t.player.watchFirst}</p><VideoClip clip={clip} /></div>;
  return <CollapsedClip clip={clip} />;
}

function CollapsedClip({ clip }: { clip: ClipInfo }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} data-watch-again
        className="self-start inline-flex items-center gap-1.5 rounded-full bg-primary-bg px-3 py-1.5 text-sm font-semibold text-primary active:scale-95 transition-transform">
        <PlayCircle size={16} aria-hidden /> {open ? t.player.hideClip : t.player.watchAgain}
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {open && <VideoClip clip={clip} />}
    </div>
  );
}
