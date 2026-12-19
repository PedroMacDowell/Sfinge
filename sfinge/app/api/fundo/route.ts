import { env } from "cloudflare:workers";
import { sameSite, reject, isManager } from "@/lib/permissions";
export async function POST(req: Request) {
  if (!sameSite(req) || !(await isManager())) return reject();
  const max = 5 * 1024 * 1024;
  const size = Number(req.headers.get("content-length"));
  if (!size || size > max) return new Response(null, { status: 413 });
  const bytes = await req.arrayBuffer();
  const sig = new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 12));
  const head = String.fromCharCode(...sig);
  const type = head.startsWith("\x89PNG\r\n\x1a\n")
    ? "image/png"
    : head.startsWith("\xff\xd8\xff")
      ? "image/jpeg"
      : head.startsWith("RIFF") && head.endsWith("WEBP")
        ? "image/webp"
        : null;
  if (!type || bytes.byteLength > max)
    return new Response(null, { status: 400 });
  const key = crypto.randomUUID();
  await env.BUCKET!.put(key, bytes, { httpMetadata: { contentType: type } });
  return Response.json({ url: "/api/fundo/" + key });
}
