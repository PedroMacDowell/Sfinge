import Storefront from "../storefront";
import { publicCatalog } from "@/lib/store";
import { today } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export const metadata = { title: "Nossa loja | Sfinge" };
export default async function Home() {
  return (
    <Storefront
      page="loja"
      initial={await publicCatalog()}
      initialDay={today()}
    />
  );
}
