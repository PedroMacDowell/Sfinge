"use client";
import { useState, useEffect, useRef } from "react";
import { Menu, X } from "lucide-react";
import {
  today,
  whats,
  products,
  type Product,
  type Catalog,
} from "@/lib/catalog";
import Home, { Values } from "./home";
import { WhatsIcon, Benefits, FAQ } from "./shared";
import { Listing } from "./listing";
import Model from "./model";
import { Footer, Ride, About, Rules, Support, Visit } from "./information";

const nav = [
  ["inicio", "Início"],
  ["modelos", "Modelos"],
  ["promocoes", "Promoções"],
  ["institucional", "Institucional"],
  ["duvidas", "Dúvidas"],
  ["suporte", "Suporte"],
  ["loja", "Loja"],
] as const;
type Page =
  | (typeof nav)[number][0]
  | "produto"
  | "test-ride"
  | "regulamentacao";
function Header({ page, catalog }: { page: Page; catalog: Catalog }) {
  const [menu, show] = useState(false),
    [scrolled, set] = useState(false);
  const bar = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  const [section, mark] = useState("inicio");
  const active =
    page === "inicio"
      ? section
      : page === "produto"
        ? "modelos"
        : ["regulamentacao"].includes(page)
          ? "suporte"
          : page;
  useEffect(() => {
    function scroll() {
      set(scrollY > 10);
      if (page === "inicio") {
        const positions = [
          ["loja", "loja"],
          ["regulamentacao", "duvidas"],
          ["sfinge", "institucional"],
          ["novidades", "promocoes"],
          ["destaques", "modelos"],
        ];
        mark(
          positions.find(
            ([id]) =>
              (document.getElementById(id)?.getBoundingClientRect().top ??
                Infinity) <
              window.innerHeight * 0.38,
          )?.[1] || "inicio",
        );
      }
    }
    function outside(e: Event) {
      if (!bar.current?.contains(e.target as Node)) show(false);
    }
    function key(e: KeyboardEvent) {
      if (menu && e.key === "Escape") {
        show(false);
        toggle.current?.focus();
      }
    }
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", key);
    };
  }, [menu, page]);
  return (
    <header ref={bar} className={"site-bar" + (scrolled ? " scrolled" : "")}>
      <div className="wrap top">
        <a href="/">
          <img
            className="logo"
            src="/logo-light.png"
            alt="Sfinge Mobilidade Elétrica"
          />
        </a>
        <nav
          id="nav-main"
          aria-label="Principal"
          className={menu ? "expanded" : ""}
        >
          {nav.map(([id, label]) => (
            <a
              className={active === id ? "active" : ""}
              aria-current={page === id ? "page" : undefined}
              key={id}
              href={id === "inicio" ? "/#iniciofala" : "/" + id}
              onClick={() => show(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <a
          className="contact"
          href={whats(catalog.phone)}
          target="_blank"
          rel="noopener"
          onClick={() => show(false)}
        >
          <WhatsIcon />
          Fale conosco
        </a>
        <button
          className="menu"
          ref={toggle}
          aria-controls="nav-main"
          aria-label="Menu"
          aria-expanded={menu}
          onClick={() => show(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
export default function Storefront({
  initial,
  initialDay,
  page = "inicio",
  product,
}: {
  initial: Catalog;
  initialDay: string;
  page?: Page;
  product?: Product;
}) {
  const [catalog, set] = useState(initial),
    [day, date] = useState(initialDay);
  useEffect(() => {
    let pending = false;
    const controller = new AbortController();
    async function sync() {
      if (document.hidden || pending) return;
      pending = true;
      try {
        const res = await fetch("/api/catalogo", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (res.ok) {
          const next = (await res.json()) as Catalog;
          set((prev) => (next.version >= prev.version ? next : prev));
          date(today());
        }
      } catch {
        /* Preserve the last complete response during a network interruption. */
      } finally {
        pending = false;
      }
    }
    function legacy() {
      if (page !== "inicio") return;
      const id = location.hash.slice(1);
      if (products.some((p) => p.id === id))
        location.replace("/produtos/" + id);
      else if (id === "promocoes") location.replace("/promocoes");
    }
    legacy();
    const timer = setInterval(sync, 15000);
    window.addEventListener("hashchange", legacy);
    window.addEventListener("focus", sync);
    window.addEventListener("pageshow", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      controller.abort();
      clearInterval(timer);
      window.removeEventListener("focus", sync);
      window.removeEventListener("hashchange", legacy);
      window.removeEventListener("pageshow", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [page]);
  return (
    <>
      <Header page={page} catalog={catalog} />
      <main id="inicio">
        {page === "inicio" && (
          <>
            <Home catalog={catalog} day={day} />
          </>
        )}
        {(page === "modelos" || page === "promocoes") && (
          <Listing catalog={catalog} day={day} sales={page === "promocoes"} />
        )}
        {page === "produto" && product && (
          <Model p={product} catalog={catalog} day={day} />
        )}
        {page === "test-ride" && <Ride catalog={catalog} />}
        {page === "institucional" && (
          <>
            <About catalog={catalog} full />
            <Values catalog={catalog} />
            <Benefits />
            <Visit catalog={catalog} />
          </>
        )}
        {page === "loja" && <Visit catalog={catalog} full />}
        {page === "suporte" && (
          <>
            <Support catalog={catalog} />
            <FAQ />
          </>
        )}
        {page === "duvidas" && (
          <>
            <h1 className="sr">Ajuda Sfinge</h1>
            <FAQ />
            <Visit catalog={catalog} />
          </>
        )}
        {page === "regulamentacao" && <Rules catalog={catalog} />}
      </main>
      <Footer catalog={catalog} />
    </>
  );
}
