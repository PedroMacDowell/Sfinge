"use client";
import { useRef, useState } from "react";
import { ArrowRight, ChevronRight, ChevronLeft, X, ZoomIn } from "lucide-react";
import {
  products,
  type Catalog,
  type Product,
  whats,
  onSale,
} from "@/lib/catalog";
import { Benefits, Price, Specs, WhatsIcon } from "./shared";
import { Cards } from "./listing";

function Gallery({ p, photos }: { p: Product; photos: string[] }) {
  const [index, set] = useState(0);
  const box = useRef<HTMLDialogElement>(null);
  const touch = useRef(0);
  const src = "/" + p.id + ".webp";
  const frames = [
    { src, title: "Vista geral", zoom: "" },
    ...photos.map((src, n) => ({ src, title: "Foto " + (n + 2), zoom: "" })),
    { src, title: "Detalhe superior", zoom: "upper" },
    { src, title: "Detalhe inferior", zoom: "lower" },
  ];
  const move = (by: number) =>
    set((i) => (i + by + frames.length) % frames.length);
  const frame = frames[index] || frames[0];
  const photo = (
    <img
      className={frame.zoom}
      src={frame.src}
      alt={p.name + " • " + frame.title}
    />
  );
  const arrows = (
    <>
      <button
        className="circle"
        aria-label="Imagem anterior"
        onClick={() => move(-1)}
      >
        <ChevronLeft />
      </button>
      <button
        className="circle"
        aria-label="Próxima imagem"
        onClick={() => move(1)}
      >
        <ChevronRight />
      </button>
    </>
  );
  const controls = {
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        move(e.key === "ArrowRight" ? 1 : -1);
      }
    },
    onTouchStart: (e: React.TouchEvent) => {
      touch.current = e.touches[0].clientX;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const diff = touch.current - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 55) move(Math.sign(diff));
    },
  };
  return (
    <div className="gallery" aria-label={"Fotos de " + p.name}>
      <div className="stage" {...controls}>
        <button
          className="enlarge"
          aria-label="Ampliar imagem"
          onClick={() => box.current?.showModal()}
        >
          {photo}
          <ZoomIn />
        </button>
        {arrows}
        <small aria-live="polite">
          {frame.title} · {index + 1}/{frames.length}
        </small>
      </div>
      <div className="thumbs">
        {frames.map((f, i) => (
          <button
            key={i}
            aria-label={f.title}
            aria-pressed={i === index}
            onClick={() => set(i)}
          >
            <img alt="" loading="lazy" src={f.src} className={f.zoom} />
          </button>
        ))}
      </div>
      <dialog
        ref={box}
        className="zoom"
        aria-label={"Galeria de " + p.name}
        {...controls}
      >
        <button
          className="close"
          aria-label="Fechar"
          onClick={() => box.current?.close()}
        >
          <X />
        </button>
        {photo}
        {arrows}
      </dialog>
    </div>
  );
}
export default function Model({
  p,
  catalog,
  day,
}: {
  p: Product;
  catalog: Catalog;
  day: string;
}) {
  const info = catalog.pages[p.id],
    offer = catalog.offers[p.id];
  const similar = products
    .filter((item) => item.id !== p.id)
    .sort(
      (a, b) =>
        Number(b.category === p.category) - Number(a.category === p.category),
    )
    .slice(0, 3);
  return (
    <>
      <div className="wrap">
        <nav className="crumbs" aria-label="Caminho">
          <a href="/modelos">Modelos</a>
          <ChevronRight />
          <a href={"/modelos?categoria=" + p.category}>{p.category}</a>
          <ChevronRight />
          {p.name}
        </nav>
        <section className="model-view">
          <Gallery key={info.photos.join()} p={p} photos={info.photos} />
          <div className="model-info">
            <div className="kicker">
              <i />
              {p.category}
              {(onSale(offer, day) || (!offer.sale && offer.badge)) &&
                " • Promoção"}
            </div>
            <h1 className="page-heading">
              {p.name.split(" ")[0]}{" "}
              <em>{p.name.split(" ").slice(1).join(" ")}</em>
            </h1>
            <p>{info.description}</p>
            <Specs p={p} />
            {info.colors && (
              <p>
                <b>Cores</b> · {info.colors}
              </p>
            )}
            {catalog.showPrices ? (
              <Price day={day} offer={offer} detail />
            ) : (
              <div className="price">
                <strong>Preço sob consulta</strong>
              </div>
            )}
            <a
              className="primary"
              href={whats(catalog.phone, p.name)}
              target="_blank"
              rel="noopener"
            >
              <WhatsIcon />
              {catalog.showPrices ? "Tenho interesse" : "Consultar preço"}
            </a>
            <a className="text-link" href={"/test-ride?modelo=" + p.id}>
              {catalog.profile.testRide
                ? "Solicitar test ride"
                : "Consultar test ride"}{" "}
              <ArrowRight size={18} />
            </a>
          </div>
        </section>
      </div>
      <Benefits />
      <section className="wrap data-sheet">
        <div>
          <h2>
            Ficha <em>técnica</em>
          </h2>
          <p>
            A autonomia varia conforme a carga, o percurso e a forma de
            condução.
          </p>
          <a className="text-link" href="/regulamentacao">
            CNH e circulação <ArrowRight size={16} />
          </a>
        </div>
        <dl>
          {Object.entries({
            Potência: p.power,
            Autonomia: p.range,
            ...p.details,
          })
            .filter(([k]) => k !== "Cores informadas")
            .map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
        </dl>
      </section>
      <section className="wrap collection related">
        <div className="section-title">
          <h2>
            Outros <em>modelos</em>
          </h2>
          <a href="/modelos" className="text-link">
            Ver catálogo <ArrowRight size={18} />
          </a>
        </div>
        <Cards catalog={catalog} day={day} filtered={similar} />
      </section>
    </>
  );
}
