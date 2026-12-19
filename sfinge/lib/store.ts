import { contentDefaults } from "./content";
import { env } from "cloudflare:workers";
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
export async function readCatalog(): Promise<Catalog> {
  const row = await env
    .DB!.prepare("SELECT data FROM catalog WHERE id=1")
    .first<{ data: string }>();
  const base = defaults();
  if (!row) return base;
  const data = JSON.parse(row.data);
  return {
    ...base,
    ...data,
    home: { ...base.home, ...data.home },
    profile: { ...base.profile, ...data.profile },
  };
}
export async function saveCatalog(input: Catalog) {
  const next = { ...input, version: input.version + 1 };
  const json = JSON.stringify(next);
  const db = env.DB!;
  const query =
    input.version === 0
      ? db
          .prepare(
            "INSERT OR IGNORE INTO catalog(id,version,data) VALUES(1,1,?)",
          )
          .bind(json)
      : db
          .prepare(
            "UPDATE catalog SET version=?,data=? WHERE id=1 AND version=?",
          )
          .bind(next.version, json, input.version);
  return (await query.run()).meta.changes === 1 ? next : null;
}
