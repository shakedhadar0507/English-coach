import { describe, expect, it } from "vitest";
import { isPushEndpoint } from "@/lib/server/push-hosts";
import { checkFormToken, issueFormToken } from "@/lib/server/form-token";

describe("push endpoints", () => {
  it("accepts the browser vendors", () => {
    for (const u of ["https://web.push.apple.com/QK", "https://fcm.googleapis.com/fcm/send/x", "https://updates.push.services.mozilla.com/wpush/v2/x", "https://wns2-par02p.notify.windows.com/w/?token=x"]) expect(isPushEndpoint(u), u).toBe(true);
  });
  it("refuses everything else", () => {
    for (const u of ["https://example.com", "http://web.push.apple.com/x", "https://evilpush.apple.com/x", "https://fcm.googleapis.com.example.com/x", "https://fcm.googleapis.com@example.com/x", "https://127.0.0.1/x", "not a url"]) expect(isPushEndpoint(u), u).toBe(false);
  });
});

describe("sign-up form stamp", () => {
  const t0 = 1_800_000_000_000;
  it("is accepted only within its time window", () => {
    const t = issueFormToken(t0);
    expect(checkFormToken(t, t0 + 1000)).toBe("too_fast");
    expect(checkFormToken(t, t0 + 10_000)).toBe("ok");
    expect(checkFormToken(t, t0 + 13 * 3600_000)).toBe("expired");
  });
  it("cannot be altered or made up", () => {
    const t = issueFormToken(t0);
    expect(checkFormToken(t.replace(/^1/, "2"), t0 + 10_000)).toBe("invalid");
    expect(checkFormToken("", t0)).toBe("invalid");
    expect(checkFormToken("a.b.c", t0)).toBe("invalid");
  });
});
