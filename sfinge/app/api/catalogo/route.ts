import { catalogSchema } from "@/lib/catalog-schema";
import { currentManager, reject, sameSite } from "@/lib/permissions";
import { conflict, publicCatalog, saveCatalog } from "@/lib/store";

export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(await publicCatalog(), {
    headers: { "Cache-Control": "no-store" },
  });
}
export async function PUT(req: Request) {
  const manager = sameSite(req) && (await currentManager());
  if (!manager) return reject();
  const body = await req.text();
  if (body.length > 100000) return new Response(null, { status: 413 });
  let input: unknown = null;
  try {
    input = JSON.parse(body);
  } catch {}
  const parsed = catalogSchema.safeParse(input);
  if (!parsed.success)
    return Response.json(
      {
        error:
          "Confira os valores, as datas, o contato e os textos institucionais.",
      },
      { status: 400 },
    );
  const result = await saveCatalog(parsed.data, manager.email);
  return result ? Response.json(result) : conflict();
}
