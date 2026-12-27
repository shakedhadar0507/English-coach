/**
 * The browser tells us where to deliver its notifications, so the address is validated like any
 * other input: only the browser vendors' push services are accepted.
 */
const EXACT = new Set(["fcm.googleapis.com", "android.googleapis.com", "jmt17.google.com"]);
const SUFFIXES = [".push.apple.com", ".push.services.mozilla.com", ".notify.windows.com"];

export function isPushEndpoint(endpoint: string): boolean {
  let u: URL;
  try { u = new URL(endpoint); } catch { return false; }
  if (u.protocol !== "https:" || u.port || u.username || u.password) return false;
  return EXACT.has(u.hostname) || SUFFIXES.some((s) => u.hostname.endsWith(s));
}
