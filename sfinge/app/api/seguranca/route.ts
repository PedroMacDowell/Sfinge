import { z } from "zod";
import { catalogSchema } from "@/lib/catalog-schema";
import { database } from "@/lib/db";
import {
  currentManager,
  record,
  reject,
  sameSite,
  type Manager,
} from "@/lib/permissions";
import { securityOverview } from "@/lib/security";
import { owners } from "@/lib/settings";
import { conflict, readVersion, saveCatalog } from "@/lib/store";

export const dynamic = "force-dynamic";
const email = z.string().trim().toLowerCase().pipe(z.email().max(180));
const version = z.number().int().nonnegative();
const action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("autorizar"), email }),
  z.object({ action: z.literal("remover"), email }),
  z.object({
    action: z.literal("encerrar"),
    id: z.string().regex(/^[a-f0-9]{64}$/),
  }),
  z.object({ action: z.literal("restaurar"), version, current: version }),
]);
const refuse = (error: string, status = 400) =>
  Response.json({ error }, { status });
const answer = async (manager: Manager, extra = {}) =>
  Response.json(
    { ...(await securityOverview(manager)), ...extra },
    { headers: { "Cache-Control": "no-store" } },
  );

export async function GET() {
  const manager = await currentManager();
  return manager ? answer(manager) : reject();
}

export async function POST(req: Request) {
  const manager = sameSite(req) && (await currentManager());
  if (!manager) return reject();
  const parsed = action.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return refuse("Confira os dados informados.");
  const input = parsed.data;
  const db = await database();

  if (input.action === "autorizar" || input.action === "remover") {
    if (!manager.owner) return reject();
    if (owners().includes(input.email))
      return refuse("Este e-mail já é dono do painel.");
    if (input.action === "autorizar") {
      await db.execute({
        sql: "INSERT OR IGNORE INTO people (email, author, created) VALUES (?, ?, ?)",
        args: [input.email, manager.email, Date.now()],
      });
      await record("autorizou", manager.email, input.email);
    } else {
      await db.batch(
        ["people", "identities", "sessions"].map((table) => ({
          sql: `DELETE FROM ${table} WHERE email = ?`,
          args: [input.email],
        })),
        "write",
      );
      await record("removeu", manager.email, input.email);
    }
    return answer(manager);
  }

  if (input.action === "encerrar") {
    const { rows } = await db.execute({
      sql: "DELETE FROM sessions WHERE id = ? AND (email = ? OR ?) RETURNING email, device",
      args: [input.id, manager.email, manager.owner ? 1 : 0],
    });
    if (rows.length)
      await record(
        "encerrou",
        manager.email,
        rows[0].email + ", " + rows[0].device,
      );
    return answer(manager);
  }

  const old = await readVersion(input.version);
  if (!old) return refuse("Esta versão não está mais disponível.", 404);
  const restored = catalogSchema.safeParse({ ...old, version: input.current });
  if (!restored.success)
    return refuse("Esta versão não é compatível com o catálogo atual.");
  const catalog = await saveCatalog(
    restored.data,
    manager.email,
    "Restaurou a versão " + input.version,
  );
  return catalog ? answer(manager, { catalog }) : conflict();
}
