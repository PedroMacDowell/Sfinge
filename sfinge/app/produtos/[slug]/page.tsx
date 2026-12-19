import Storefront from "../../storefront";
import { products, today } from "@/lib/catalog";
import { publicCatalog } from "@/lib/store";
import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
async function resolveProduct({ params }: Props) {
  const { slug } = await params;
  const product = products.find((p) => p.id === slug);
  if (!product) notFound();
  return product;
}
export async function generateMetadata(props: Props) {
  const p = await resolveProduct(props);
  return {
    title: p.name + " | Sfinge",
    description:
      "Conheça a Sfinge " +
      p.name +
      ", com potência de " +
      p.power +
      " e autonomia de " +
      p.range +
      ". Veja fotos e especificações técnicas.",
  };
}
export default async function Model(props: Props) {
  const product = await resolveProduct(props);
  return (
    <Storefront
      page="produto"
      product={product}
      initial={await publicCatalog()}
      initialDay={today()}
    />
  );
}
