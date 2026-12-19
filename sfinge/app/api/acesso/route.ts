import { env } from "cloudflare:workers";
import {
  sameSite,
  reject,
  digest,
  sessionId,
  sessionName,
  ttl,
} from "@/lib/permissions";
import { fingerprint } from "@/lib/access";

function response(req: Request, value: string) {
  const secure = new URL(req.url).protocol === "https:" ? "; Secure" : "";
  return Response.json(
    { ok: true },
    {
      headers: {
        "Cache-Control": "no-store",
        "Set-Cookie":
          sessionName +
          "=" +
          value +
          "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
          (value ? ttl : 0) +
          secure,
      },
    },
  );
}
export async function POST(req: Request) {
  if (!sameSite(req) || Number(req.headers.get("content-length")) > 256)
    return reject();
  const token = (await req.text()).trim();
  if (token.length !== 28 || (await digest(token)) !== fingerprint)
    return reject();
  const value = crypto.randomUUID() + crypto.randomUUID();
  const db = env.DB!;
  await db.batch([
    db
      .prepare(
        "DELETE FROM managers WHERE user_id LIKE 'session:%' AND created <= ?",
      )
      .bind(Date.now() - ttl * 1000),
    db
      .prepare("INSERT INTO managers (user_id,created) VALUES (?,?)")
      .bind("session:" + (await digest(value)), Date.now()),
  ]);
  return response(req, value);
}
export async function DELETE(req: Request) {
  if (!sameSite(req)) return reject();
  const id = await sessionId();
  if (id)
    await env
      .DB!.prepare("DELETE FROM managers WHERE user_id=?")
      .bind(id)
      .run();
  return response(req, "");
}
