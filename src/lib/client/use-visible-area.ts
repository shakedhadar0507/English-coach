"use client";

import { useEffect, useState } from "react";

/**
 * The part of the screen that is actually visible, i.e. above the on-screen keyboard.
 * iPhone Safari keeps the page at full height when the keyboard opens and scrolls it instead;
 * placing content in this area (and holding the page still) avoids that jump.
 */
export function useVisibleArea(active: boolean): { top: number; height: number } | null {
  const [area, setArea] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!active || !vv) return;
    const update = () => {
      if (window.scrollY > 0) window.scrollTo(0, 0);
      setArea((a) => (a && a.top === vv.offsetTop && a.height === vv.height ? a : { top: vv.offsetTop, height: vv.height }));
    };
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      document.body.style.overflow = overflow;
    };
  }, [active]);
  return active ? area : null;
}
