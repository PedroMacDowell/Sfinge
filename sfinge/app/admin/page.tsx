import { currentManager } from "@/lib/permissions";
import { hasDatabase } from "@/lib/settings";
import { readCatalog } from "@/lib/store";
import Dashboard from "./dashboard";
import Login from "./login";
import "./admin.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Painel | Sfinge",
  robots: { index: false, follow: false },
};
type Props = { searchParams: Promise<{ erro?: string | string[] }> };
export default async function Admin({ searchParams }: Props) {
  const manager = hasDatabase() ? await currentManager() : null;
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
      {manager ? (
        <Dashboard initial={await readCatalog()} />
      ) : (
        <Login error={String((await searchParams).erro ?? "")} />
      )}
    </main>
  );
}
