import data from "./products.json";

export const products = data;
export type Product = (typeof products)[number];
export const money = (n: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    n / 100,
  );
export const today = () =>
  new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10);
export type Offer = {
  price: number;
  monthly: number;
  extended: number;
  pix: number;
  sale: number;
  start: string;
  end: string;
  badge: boolean;
};
export type Catalog = ReturnType<typeof import("./content").contentDefaults> & {
  version: number;
  showPrices: boolean;
  phone: string;
  offers: Record<string, Offer>;
  slides: { id: string; background: string }[];
};
export function onSale(o: Offer, date: string) {
  return !!o.sale && (!o.start || date >= o.start) && (!o.end || date <= o.end);
}
export function whats(phone: string, name = "") {
  return (
    "https://wa.me/" +
    phone +
    "?text=" +
    encodeURIComponent(
      name
        ? "Olá, Sfinge! Tenho interesse no modelo " +
            name +
            ". Podem me informar a disponibilidade?"
        : "Olá, Sfinge! Gostaria de saber mais sobre os modelos elétricos.",
    )
  );
}
export function backdrop(slide: Catalog["slides"][number]) {
  return (
    slide.background || (slide.id === "v29-pro" ? "/hero.webp" : "/studio.webp")
  );
}
