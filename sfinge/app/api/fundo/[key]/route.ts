import { env } from "cloudflare:workers";
export async function GET(req: Request) {
  const key = new URL(req.url).pathname.split("/").pop()!;
  if (!/^[a-f0-9-]{36}$/.test(key)) return new Response(null, { status: 404 });
  const asset = await env.BUCKET!.get(key);
  if (!asset) return new Response(null, { status: 404 });
  return new Response(asset.body as unknown as ReadableStream, {
    headers: {
      "Content-Type": asset.httpMetadata!.contentType!,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
