import Storefront from "../storefront";
import { publicCatalog } from "@/lib/store";
import { today } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export const metadata = { title: "A Sfinge | Sfinge" };
export default async function Home() {
  return (
    <Storefront
      page="institucional"
      initial={await publicCatalog()}
      initialDay={today()}
    />
  );
}
