"use client";

import { useLinkStatus } from "next/link";
import type { ReactNode } from "react";

/** Shows a small spinner inside a link while its navigation is pending, so a tap always gets visible feedback. */
export function LinkPending({ children }: { children: ReactNode }) {
  const { pending } = useLinkStatus();
  return (
    <>
      {children}
      {pending && <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
    </>
  );
}
