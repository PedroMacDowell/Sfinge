import Storefront from "../storefront";
import { publicCatalog } from "@/lib/store";
import { today } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export const metadata = { title: "Dúvidas frequentes | Sfinge" };
export default async function Home() {
  return (
    <Storefront
      page="duvidas"
      initial={await publicCatalog()}
      initialDay={today()}
    />
  );
}
