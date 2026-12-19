import Storefront from "../storefront";
import { publicCatalog } from "@/lib/store";
import { today } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export const metadata = { title: "CNH e regras de circulação | Sfinge" };
export default async function Home() {
  return (
    <Storefront
      page="regulamentacao"
      initial={await publicCatalog()}
      initialDay={today()}
    />
  );
}
