import { videoId } from "@/lib/content";
import { z } from "zod";
import { products } from "@/lib/catalog";
import { publicCatalog, saveCatalog } from "@/lib/store";
import { sameSite, reject, isManager } from "@/lib/permissions";

export const dynamic = "force-dynamic";
const amount = z.number().int().min(0).max(99999999);
const date = z.union([z.literal(""), z.string().date()]);
const item = z
  .object({
    price: amount.positive(),
    monthly: amount,
    extended: amount,
    pix: amount,
    badge: z.boolean(),
    sale: amount,
    start: date,
    end: date,
  })
  .refine(
    (o) =>
      o.sale < o.price &&
      o.pix < o.price &&
      (!o.start || !o.end || o.start <= o.end),
  );
const id = z.string().refine((value) => products.some((p) => p.id === value));
const email = z.union([z.literal(""), z.string().max(180).email()]);
const image = z.string().regex(/^(?:\/api\/fundo\/[a-f0-9-]{36})?$/);
const schema = z.object({
  home: z.object({
    rideImage: image,
    poster: image,
    newsImage: image,
    supportImage: image,
    rideText: z.string().max(280),
    featured: z
      .array(id)
      .length(6)
      .refine((ids) => new Set(ids).size === 6),
    mission: z.string().trim().min(1).max(500),
    vision: z.string().trim().min(1).max(500),
    values: z.string().trim().min(1).max(500),
  }),
  profile: z.object({
    address: z.string().max(300),
    hours: z.string().max(180),
    email,
    careers: email,
    testRide: z.boolean(),
    about: z.string().max(1500),
    video: z
      .string()
      .max(300)
      .refine((v) => !v || !!videoId(v)),
  }),
  pages: z
    .record(
      id,
      z.object({
        description: z.string().max(900),
        colors: z.string().max(160),
        photos: z
          .array(z.string().regex(/^\/api\/fundo\/[a-f0-9-]{36}$/))
          .max(6),
      }),
    )
    .refine((values) => products.every((p) => Object.hasOwn(values, p.id))),
  showPrices: z.boolean(),
  version: z.number().int().nonnegative(),
  phone: z.string().regex(/^55[1-9]\d{9,10}$/),
  offers: z
    .record(id, item)
    .refine((values) => products.every((p) => Object.hasOwn(values, p.id))),
  slides: z
    .array(
      z.object({
        id,
        background: z.string().regex(/^(?:\/api\/fundo\/[a-f0-9-]{36})?$/),
      }),
    )
    .length(3),
});
export async function GET() {
  return Response.json(await publicCatalog(), {
    headers: { "Cache-Control": "no-store" },
  });
}
export async function PUT(req: Request) {
  if (!sameSite(req) || !(await isManager())) return reject();
  if (Number(req.headers.get("content-length")) > 100000)
    return new Response(null, { status: 413 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return Response.json(
      {
        error:
          "Confira os valores, as datas, o contato e os textos institucionais.",
      },
      { status: 400 },
    );
  const result = await saveCatalog(parsed.data);
  return result
    ? Response.json(result)
    : Response.json(
        {
          error:
            "Outra pessoa editou a loja. Recarregue a página e confira os valores.",
        },
        { status: 409 },
      );
}
