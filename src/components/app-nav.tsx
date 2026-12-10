"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, Home, Mic, RotateCcw, Settings } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { cn } from "./ui";
import { isFocus } from "./top-bar";

const items = [
  { href: "/", key: "home", icon: Home },
  { href: "/reading", key: "reading", icon: BookOpenText },
  { href: "/practice/vocabulary/review", key: "review", icon: RotateCcw },
  { href: "/speak", key: "speak", icon: Mic },
] as const;

export function AppNav() {
  const pathname = usePathname();
  const { t } = useI18n();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const focus = isFocus(pathname);

  return (
    <>
      {/* Desktop side navigation */}
      <nav aria-label="Main" className="hidden md:flex fixed inset-y-0 start-0 w-60 flex-col gap-1 border-e border-border bg-card px-3 py-6">
        <Link href="/" dir="ltr" className="px-3 pb-6 text-xl font-extrabold text-left bg-gradient-to-r from-primary to-blue bg-clip-text text-transparent">English Coach</Link>
        {items.map(({ href, key, icon: Icon }) => (
          <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined}
            className={cn("flex items-center gap-3 rounded-xl px-3 py-3 font-medium transition-colors",
              isActive(href) ? "bg-primary-bg text-primary" : "text-muted hover:bg-surface hover:text-text")}>
            <Icon size={20} aria-hidden /> {t.nav[key]}
          </Link>
        ))}
        <div className="mt-auto">
          <Link href="/settings" aria-current={isActive("/settings") ? "page" : undefined}
            className={cn("flex items-center gap-3 rounded-xl px-3 py-3 font-medium", isActive("/settings") ? "bg-primary-bg text-primary" : "text-muted hover:bg-surface")}>
            <Settings size={20} aria-hidden /> {t.nav.settings}
          </Link>
        </div>
      </nav>

      {/* Mobile bottom navigation */}
      <nav aria-label="Main" className={cn("md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-card/95 backdrop-blur safe-bottom", focus && "hidden")}>
        <ul className="grid grid-cols-4">
          {items.map(({ href, key, icon: Icon }) => (
            <li key={href}>
              <Link href={href} aria-current={isActive(href) ? "page" : undefined}
                className={cn("flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium min-h-14 active:scale-90 transition-transform",
                  isActive(href) ? "text-primary" : "text-muted")}>
                <Icon size={22} aria-hidden strokeWidth={isActive(href) ? 2.4 : 1.8} />
                {t.nav[key]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
