import { env } from "cloudflare:workers";
import { cookies } from "next/headers";

export const sessionName = "sfinge_session";
export const ttl = 8 * 60 * 60;

export async function digest(value: string) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
export async function sessionId() {
  const value = (await cookies()).get(sessionName)?.value;
  return value ? "session:" + (await digest(value)) : null;
}
export async function isManager() {
  const id = await sessionId();
  return !!(
    id &&
    (await env
      .DB!.prepare("SELECT 1 FROM managers WHERE user_id = ? AND created > ?")
      .bind(id, Date.now() - ttl * 1000)
      .first())
  );
}
export function sameSite(req: Request) {
  return (
    req.headers.get("x-sfinge") === "admin" &&
    (!req.headers.has("origin") ||
      req.headers.get("origin") === new URL(req.url).origin)
  );
}
export const reject = () =>
  Response.json({ error: "Acesso restrito." }, { status: 403 });
