import { database } from "@/lib/db";

type Context = { params: Promise<{ key: string }> };
export async function GET(_req: Request, { params }: Context) {
  const { key } = await params;
  if (!/^[a-f0-9-]{36}$/.test(key)) return new Response(null, { status: 404 });
  const db = await database();
  const { rows } = await db.execute({
    sql: "SELECT type, data FROM images WHERE key = ?",
    args: [key],
  });
  if (!rows.length) return new Response(null, { status: 404 });
  return new Response(rows[0].data as ArrayBuffer, {
    headers: {
      "Content-Type": String(rows[0].type),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
