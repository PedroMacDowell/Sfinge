import { type Catalog, money, products } from "./catalog";

const yes = (value: boolean) => (value ? "sim" : "não");
const amount = (value: number) => (value ? money(value) : "vazio");
const day = (value: string) =>
  value ? value.split("-").reverse().join("/") : "vazio";
const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

/** Descreve em português o que mudou entre duas versões do catálogo. */
export function describeChanges(before: Catalog, after: Catalog) {
  const lines: string[] = [];
  if (before.showPrices !== after.showPrices)
    lines.push(
      after.showPrices ? "Preços exibidos na loja" : "Preços ocultos na loja",
    );
  if (before.phone !== after.phone)
    lines.push(`WhatsApp: ${before.phone} → ${after.phone}`);

  for (const { id, name } of products) {
    const a = before.offers[id];
    const b = after.offers[id];
    for (const [key, label] of [
      ["price", "preço"],
      ["pix", "desconto no Pix"],
      ["monthly", "parcela de 12x"],
      ["extended", "parcela de 21x"],
      ["sale", "preço promocional"],
    ] as const)
      if (a[key] !== b[key])
        lines.push(`${name}, ${label}: ${amount(a[key])} → ${amount(b[key])}`);
    for (const [key, label] of [
      ["start", "início da promoção"],
      ["end", "fim da promoção"],
    ] as const)
      if (a[key] !== b[key])
        lines.push(`${name}, ${label}: ${day(a[key])} → ${day(b[key])}`);
    if (a.badge !== b.badge)
      lines.push(`${name}, destaque de oferta: ${yes(b.badge)}`);

    const p = before.pages[id];
    const q = after.pages[id];
    if (p.description !== q.description) lines.push(`${name}: descrição`);
    if (p.colors !== q.colors) lines.push(`${name}: cores`);
    if (!same(p.photos, q.photos)) lines.push(`${name}: fotos`);
  }

  if (!same(before.slides, after.slides)) lines.push("Banners");
  if (!same(before.home.featured, after.home.featured))
    lines.push("Modelos em destaque");
  for (const [key, label] of [
    ["mission", "Missão"],
    ["vision", "Visão"],
    ["values", "Valores"],
    ["rideText", "Chamada do test ride"],
    ["rideImage", "Foto do test ride"],
    ["poster", "Capa do vídeo"],
    ["newsImage", "Foto de novidades"],
    ["supportImage", "Foto de assistência"],
  ] as const)
    if (before.home[key] !== after.home[key]) lines.push(label);
  for (const [key, label] of [
    ["address", "Endereço"],
    ["hours", "Horário"],
    ["email", "E-mail de atendimento"],
    ["careers", "E-mail para currículos"],
    ["video", "Vídeo institucional"],
    ["about", "Sobre a Sfinge"],
  ] as const)
    if (before.profile[key] !== after.profile[key]) lines.push(label);
  if (before.profile.testRide !== after.profile.testRide)
    lines.push(`Pedidos de test ride: ${yes(after.profile.testRide)}`);
  return lines;
}
