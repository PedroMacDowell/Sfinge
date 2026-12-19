import { database } from "@/lib/db";
import { currentManager, reject, sameSite } from "@/lib/permissions";

// A Vercel recusa pedidos acima de 4,5 MB.
const max = 4 * 1024 * 1024;
export async function POST(req: Request) {
  const manager = sameSite(req) && (await currentManager());
  if (!manager) return reject();
  const size = Number(req.headers.get("content-length"));
  if (!size || size > max) return new Response(null, { status: 413 });
  const bytes = new Uint8Array(await req.arrayBuffer());
  const head = String.fromCharCode(...bytes.subarray(0, 12));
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
  const db = await database();
  await db.execute({
    sql: "INSERT INTO images (key, type, data, author, created) VALUES (?, ?, ?, ?, ?)",
    args: [key, type, bytes, manager.email, Date.now()],
  });
  return Response.json({ url: "/api/fundo/" + key });
}
