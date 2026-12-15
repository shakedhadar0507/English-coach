"use client";

/** Web push on this device: support check, turning it on, and keeping the server's copy of the subscription current. */
export function urlBase64ToUint8Array(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export const pushSupported = () =>
  typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

export const isStandalone = () =>
  typeof window !== "undefined" && (window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true);

async function save(sub: PushSubscription) {
  const res = await fetch("/api/push/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ subscription: sub.toJSON() }) });
  if (!res.ok) throw new Error(String(res.status));
}

async function subscription(publicKey: string): Promise<PushSubscription> {
  const reg = await navigator.serviceWorker.ready;
  return (await reg.pushManager.getSubscription())
    ?? reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) });
}

/** Asks for permission (must run inside a tap on iPhone), subscribes and saves. Returns the resulting permission. */
export async function enablePush(publicKey: string): Promise<NotificationPermission> {
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return perm;
  await save(await subscription(publicKey));
  return perm;
}

/**
 * When notifications are already allowed, make sure this device has a subscription and the server knows it.
 * A re-installed home-screen app gets a new subscription; without this, reminders keep going to the old one.
 */
export async function syncPush(publicKey: string) {
  if (!pushSupported() || Notification.permission !== "granted") return;
  await save(await subscription(publicKey));
}
