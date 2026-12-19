import "server-only";
import { describeChanges } from "./changes";
import { contentDefaults } from "./content";
import { database } from "./db";
import { hasDatabase } from "./settings";
import { products, onSale, today, type Catalog } from "./catalog";

import amounts from "./prices.json";
export function defaults(): Catalog {
  return {
    ...contentDefaults(),
    version: 0,
    showPrices: true,
    phone: "5521969950522",
    offers: Object.fromEntries(
      amounts.map(({ id, price, monthly, extended, pix }) => [
        id,
        {
          price,
          monthly,
          extended,
          pix,
          badge: ["n10", "x18", "v10-max-s"].includes(id),
          sale: 0,
          start: "",
          end: "",
        },
      ]),
    ),
    slides: products.slice(0, 3).map((p) => ({ id: p.id, background: "" })),
  };
}

export async function publicCatalog(): Promise<Catalog> {
  const data = await readCatalog();
  if (data.showPrices) return data;
  const day = today();
  // Only campaign badges are visible in consultation mode.
  return {
    ...data,
    offers: Object.fromEntries(
      Object.entries(data.offers).map(([id, o]) => [
        id,
        {
          price: 0,
          monthly: 0,
          extended: 0,
          pix: 0,
          sale: 0,
          start: "",
          end: "",
          badge: onSale(o, day) || (!o.sale && o.badge),
        },
      ]),
    ),
  };
}
function complete(json: string): Catalog {
  const base = defaults();
  const data = JSON.parse(json);
  return {
    ...base,
    ...data,
    home: { ...base.home, ...data.home },
    profile: { ...base.profile, ...data.profile },
  };
}
export async function readCatalog(): Promise<Catalog> {
  // Sem banco configurado, a vitrine mostra o catálogo original.
  if (!hasDatabase()) return defaults();
  const db = await database();
  const { rows } = await db.execute("SELECT data FROM catalog WHERE id = 1");
  return rows.length ? complete(String(rows[0].data)) : defaults();
}

const keepVersions = 200;
/** Grava uma nova versão. Devolve null se outra pessoa salvou antes. */
export async function saveCatalog(
  input: Catalog,
  author: string,
  note?: string,
) {
  const db = await database();
  const tx = await db.transaction("write");
  try {
    const { rows } = await tx.execute("SELECT data FROM catalog WHERE id = 1");
    const before = rows.length ? complete(String(rows[0].data)) : defaults();
    if (before.version !== input.version) return null;
    const next = { ...input, version: input.version + 1 };
    const changes = describeChanges(before, next);
    const keep = (catalog: Catalog, lines: string[], by: string) =>
      tx.execute({
        sql: "INSERT INTO history (version, data, changes, author, created) VALUES (?, ?, ?, ?, ?)",
        args: [
          catalog.version,
          JSON.stringify(catalog),
          JSON.stringify(lines),
          by,
          Date.now(),
        ],
      });
    if (!rows.length) await keep(before, ["Catálogo original"], "");
    await keep(next, note ? [note, ...changes] : changes, author);
    await tx.execute({
      sql: "INSERT OR REPLACE INTO catalog (id, version, data) VALUES (1, ?, ?)",
      args: [next.version, JSON.stringify(next)],
    });
    // Preserva sempre o catálogo original, que é a versão 0.
    await tx.execute({
      sql: "DELETE FROM history WHERE version > 0 AND version <= ?",
      args: [next.version - keepVersions],
    });
    await tx.commit();
    return next;
  } finally {
    tx.close();
  }
}
export async function readVersion(version: number) {
  const db = await database();
  const { rows } = await db.execute({
    sql: "SELECT data FROM history WHERE version = ?",
    args: [version],
  });
  return rows.length ? complete(String(rows[0].data)) : null;
}
export const conflict = () =>
  Response.json(
    {
      error:
        "Outra pessoa editou a loja. Recarregue a página e confira os valores.",
    },
    { status: 409 },
  );
