import Storefront from "../storefront";
import { publicCatalog } from "@/lib/store";
import { today } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export const metadata = { title: "Modelos elétricos | Sfinge" };
export default async function Home() {
  return (
    <Storefront
      page="modelos"
      initial={await publicCatalog()}
      initialDay={today()}
    />
  );
}
