"use client";

import { useEffect } from "react";
import { syncPush } from "@/lib/client/push";

/** Re-registers this device for reminders on every app start (cheap: one small request). */
export function PushSync({ publicKey }: { publicKey: string | null }) {
  useEffect(() => { if (publicKey) syncPush(publicKey).catch(() => {}); }, [publicKey]);
  return null;
}
