import Storefront from "./storefront";
import { publicCatalog } from "@/lib/store";
import { today } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default async function Home() {
  return <Storefront initial={await publicCatalog()} initialDay={today()} />;
}
