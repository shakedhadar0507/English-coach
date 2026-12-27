import { z } from "zod";
import { route } from "@/lib/server/http";
import { sendToUser } from "@/lib/server/push";

export const POST = route(z.object({}), (user) => sendToUser(user.id, { title: "English Coach", body: "ההתראות פועלות במכשיר הזה. התזכורת היומית תגיע בערב אם לא תרגלת.", url: "/" }), { limit: { name: "push-test", max: 5, windowSeconds: 600 } });
