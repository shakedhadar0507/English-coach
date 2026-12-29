import { createServer, type Server } from "node:net";

/** Minimal SMTP server for tests: accepts everything and keeps it in memory. Nothing leaves the machine. */
export function smtpSink(port: number) {
  const mails: { to: string; body: string }[] = [];
  const server: Server = createServer((socket) => {
    let buffer = "", to = "", inData = false;
    const say = (line: string) => socket.write(line + "\r\n");
    say("220 test");
    socket.on("error", () => {});
    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      for (;;) {
        if (inData) {
          const end = buffer.indexOf("\r\n.\r\n");
          if (end < 0) return;
          mails.push({ to, body: decode(buffer.slice(0, end)) });
          buffer = buffer.slice(end + 5);
          inData = false;
          say("250 ok");
          continue;
        }
        const nl = buffer.indexOf("\r\n");
        if (nl < 0) return;
        const line = buffer.slice(0, nl);
        buffer = buffer.slice(nl + 2);
        if (/^EHLO/i.test(line)) { say("250-test"); say("250 AUTH PLAIN"); }
        else if (/^AUTH/i.test(line)) say("235 ok");
        else if (/^RCPT TO/i.test(line)) { to = line.match(/<(.+?)>/)?.[1] ?? ""; say("250 ok"); }
        else if (/^DATA/i.test(line)) { inData = true; say("354 go"); }
        else if (/^QUIT/i.test(line)) { say("221 bye"); socket.end(); }
        else say("250 ok");
      }
    });
  });
  return {
    mails,
    start: () => new Promise<void>((resolve, reject) => { server.once("error", reject); server.listen(port, "127.0.0.1", resolve); }),
    stop: () => new Promise<void>((resolve) => server.close(() => resolve())),
    /** The newest link sent to an address that contains `part`. */
    link(to: string, part: string) {
      const mail = mails.filter((m) => m.to === to && m.body.includes(part)).at(-1);
      return mail?.body.match(new RegExp(`https?://[^\\s"<]*${part}[^\\s"<]*`))?.[0].replace(/&amp;/g, "&");
    },
  };
}

/** Undoes quoted-printable and base64 bodies well enough to find links. */
function decode(raw: string) {
  const qp = raw.replace(/=\r\n/g, "").replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  const b64 = [...raw.matchAll(/base64\r\n(?:[^\r\n]+\r\n)*\r\n([A-Za-z0-9+/=\r\n]+)/g)].map((m) => Buffer.from(m[1], "base64").toString("utf8")).join("\n");
  return qp + "\n" + b64;
}
