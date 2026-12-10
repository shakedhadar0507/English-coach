import { z } from "zod";
import { route } from "@/lib/server/http";
import { transcribe } from "@/lib/ai/transcribe";

// A 4-second 16 kHz mono WAV is ~128 KB, ~170 KB as base64.
export const POST = route(z.object({ audio: z.string().min(100).max(400_000), lang: z.enum(["en", "he"]) }), async (user, b) => ({ text: await transcribe(user.id, b.audio, b.lang) }), { maxBytes: 420_000 });
