import Storefront from "../storefront";
import { publicCatalog } from "@/lib/store";
import { today } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export const metadata = { title: "Promoções | Sfinge" };
export default async function Home() {
  return (
    <Storefront
      page="promocoes"
      initial={await publicCatalog()}
      initialDay={today()}
    />
  );
}
