import Storefront from "../storefront";
import { publicCatalog } from "@/lib/store";
import { today } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export const metadata = { title: "Test ride | Sfinge" };
export default async function Home() {
  return (
    <Storefront
      page="test-ride"
      initial={await publicCatalog()}
      initialDay={today()}
    />
  );
}
