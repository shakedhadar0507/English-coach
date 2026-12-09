"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Settings } from "lucide-react";
import { useI18n } from "@/i18n/client";

export const FOCUS_ROUTES = [/^\/daily/];
export const isFocus = (p: string) => FOCUS_ROUTES.some((r) => r.test(p));

/** Parent screen for the back button when there is no in-app history to go back to. */
function parentOf(path: string): string {
  if (path.startsWith("/practice/vocabulary/word/")) return "/practice/vocabulary";
  if (path === "/practice/vocabulary") return "/";
  if (path.startsWith("/reading/")) return "/reading";
  if (path.startsWith("/practice/vocabulary/review")) return "/";
  const parts = path.split("/").filter(Boolean);
  if (parts.length <= 1) return "/";
  return "/" + parts.slice(0, -1).join("/");
}

/** Top bar on every screen: back button (except Home), and the app name on the left side. */
export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t, locale } = useI18n();
  if (isFocus(pathname)) return null;
  const Back = locale === "he" ? ArrowRight : ArrowLeft;
  const back = () => {
    const sameOrigin = document.referrer && new URL(document.referrer).origin === window.location.origin;
    if (window.history.length > 1 && sameOrigin) router.back();
    else router.push(parentOf(pathname));
  };
  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 px-4 py-2.5 bg-surface/90 backdrop-blur safe-top border-b border-border/60">
      {pathname !== "/" ? (
        <button type="button" onClick={back} data-back aria-label={t.common.back}
          className="inline-flex items-center gap-1 rounded-full ps-1 pe-3 py-1.5 font-semibold text-text hover:bg-card active:scale-95 active:bg-card transition-transform">
          <Back size={22} aria-hidden /> <span className="text-sm">{t.common.back}</span>
        </button>
      ) : <span />}
      <div className="ms-auto flex items-center gap-1" dir="ltr">
        <Link href="/" className="font-extrabold text-lg tracking-tight md:hidden active:opacity-60 bg-gradient-to-r from-primary to-blue bg-clip-text text-transparent">English Coach</Link>
        <Link href="/settings" aria-label={t.nav.settings} className="p-2 rounded-full text-muted hover:text-text hover:bg-card active:scale-90 transition-transform md:hidden"><Settings size={22} /></Link>
      </div>
    </header>
  );
}
