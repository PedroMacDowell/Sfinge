import { isManager } from "@/lib/permissions";
import { readCatalog } from "@/lib/store";
import Dashboard from "./dashboard";
import "./admin.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Painel | Sfinge",
  robots: { index: false, follow: false },
};
export default async function Admin() {
  const initial = (await isManager()) ? await readCatalog() : null;
  return (
    <main className="admin">
      <header>
        <div className="wrap top">
          <a href="/">
            <img className="logo" alt="Sfinge" src="/logo-light.png" />
          </a>
          <a href="/">Ver loja</a>
        </div>
      </header>
      <Dashboard initial={initial} />
    </main>
  );
}
