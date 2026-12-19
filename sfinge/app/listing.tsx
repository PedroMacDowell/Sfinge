"use client";
import { useEffect, useState } from "react";
import {
  BatteryCharging,
  Zap,
  SlidersHorizontal,
  Tag,
  ArrowRight,
  Search,
} from "lucide-react";
import {
  money,
  onSale,
  products,
  type Catalog,
  type Product,
} from "@/lib/catalog";
import { Price } from "./shared";
type Props = { catalog: Catalog; day: string };
export function Cards({
  catalog,
  day,
  filtered,
}: Props & { filtered: Product[] }) {
  const promo = (p: Product) => {
    const o = catalog.offers[p.id];
    return onSale(o, day) || (!o.sale && o.badge);
  };
  return (
    <div className="grid">
      {filtered.map((p) => (
        <a
          className="card"
          key={p.id}
          aria-label={
            "Ver detalhes de " +
            p.name +
            ", " +
            (catalog.showPrices
              ? money(
                  onSale(catalog.offers[p.id], day)
                    ? catalog.offers[p.id].sale
                    : catalog.offers[p.id].price,
                )
              : "preço sob consulta")
          }
          href={"/produtos/" + p.id}
        >
          <div className="product-image">
            {promo(p) && <span className="tag">Promoção</span>}
            <img loading="lazy" src={"/" + p.id + ".webp"} alt="" />
          </div>
          <div className="card-info">
            <h3>{p.name}</h3>
            <div className="mini">
              <Zap />
              {p.power}
              <BatteryCharging />
              {p.range}
            </div>
            {catalog.showPrices ? (
              <Price day={day} offer={catalog.offers[p.id]} />
            ) : (
              <div className="price">
                <strong>Preço sob consulta</strong>
                <span>Atendimento pelo WhatsApp</span>
              </div>
            )}
            <span className="more">Ver detalhes</span>
          </div>
        </a>
      ))}
    </div>
  );
}
const categories = [
  "Todos",
  "Bicicletas",
  "Scooters",
  "Triciclos",
  "Promoções",
];
const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export function Listing({
  catalog,
  day,
  home = false,
  sales = false,
}: Props & { home?: boolean; sales?: boolean }) {
  const [category, choose] = useState("Todos"),
    [search, setSearch] = useState(""),
    [sort, order] = useState("");
  useEffect(() => {
    const url = new URL(location.href);
    const c = url.searchParams.get("categoria") || "Todos";
    if (categories.includes(c) && !(sales && c === "Promoções")) choose(c);
    if (!home) {
      setSearch(url.searchParams.get("q") || "");
      order(url.searchParams.get("ordem") || "");
    }
  }, [home, sales]);
  function sync(key: string, value: string) {
    const url = new URL(location.href);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    history.replaceState(history.state, "", url);
  }
  const active = (p: Product) => {
    const o = catalog.offers[p.id];
    return onSale(o, day) || (!o.sale && o.badge);
  };
  const price = (p: Product) => {
    const o = catalog.offers[p.id];
    return onSale(o, day) ? o.sale : o.price;
  };
  const items = products.filter(
    (p) =>
      (!sales || active(p)) &&
      (category === "Todos" ||
        category === p.category ||
        (category === "Promoções" && active(p))) &&
      normalize(p.name).includes(normalize(search)),
  );
  if (sort === "nome")
    items.sort((a, b) =>
      a.name.localeCompare(b.name, "pt-BR", { numeric: true }),
    );
  else if (catalog.showPrices && ["menor", "maior"].includes(sort))
    items.sort((a, b) => (price(a) - price(b)) * (sort === "menor" ? 1 : -1));
  const filtered = home && category === "Todos" ? items.slice(0, 6) : items;
  return (
    <section id="modelos" className="wrap collection">
      <div className="section-title">
        {home ? (
          <h2>
            Nossos <em>modelos</em>
          </h2>
        ) : (
          <h1 className="page-heading">
            {sales ? (
              <>
                Em <em>promoção</em>
              </>
            ) : (
              <>
                Todos os <em>modelos</em>
              </>
            )}
          </h1>
        )}
        <div className="filters" role="group" aria-label="Filtrar modelos">
          {categories
            .filter((c) => !sales || c !== "Promoções")
            .map((c) => (
              <button
                key={c}
                aria-pressed={category === c}
                onClick={() => {
                  choose(c);
                  sync("categoria", c === "Todos" ? "" : c);
                }}
              >
                {c === "Promoções" && <Tag size={16} />}
                {c}
              </button>
            ))}
        </div>
      </div>
      {!home && (
        <div className="search-line">
          <label>
            <Search size={19} />
            <input
              type="search"
              aria-label="Buscar modelo"
              placeholder="Buscar por modelo"
              value={search}
              maxLength={80}
              onChange={(e) => {
                setSearch(e.target.value);
                sync("q", e.target.value);
              }}
            />
          </label>
          <select
            aria-label="Ordenar modelos"
            value={!catalog.showPrices && sort !== "nome" ? "" : sort}
            onChange={(e) => {
              order(e.target.value);
              sync("ordem", e.target.value);
            }}
          >
            <option value="">Destaques</option>
            <option value="nome">Nome A–Z</option>
            {catalog.showPrices && (
              <>
                <option value="menor">Menor preço</option>
                <option value="maior">Maior preço</option>
              </>
            )}
          </select>
          <small role="status">
            {items.length} {items.length === 1 ? "modelo" : "modelos"}
          </small>
        </div>
      )}
      <Cards catalog={catalog} day={day} filtered={filtered} />
      {!filtered.length ? (
        <div className="empty">
          <SlidersHorizontal />
          <p>
            {sales && !products.some(active)
              ? "Sem promoções no momento."
              : "Nenhum modelo encontrado com esses filtros."}
          </p>
          <a className="primary" href="/modelos">
            Ver todos os modelos
          </a>
        </div>
      ) : (
        home && (
          <div className="center-action">
            <a className="outline" href="/modelos">
              Ver catálogo completo <ArrowRight size={20} />
            </a>
          </div>
        )
      )}
    </section>
  );
}
