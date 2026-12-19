"use client";
import { useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  ArrowUpRight,
} from "lucide-react";
import { products, type Catalog, onSale, money } from "@/lib/catalog";
import { videoId } from "@/lib/content";
import { Hero } from "./shared";
import { Visit } from "./information";

type Props = { catalog: Catalog; day: string };
function Highlights({ catalog, day }: Props) {
  const rail = useRef<HTMLDivElement>(null);
  function step(direction: number) {
    const el = rail.current;
    if (!el) return;
    const distance =
      (el.children[1] as HTMLElement).offsetLeft -
      (el.children[0] as HTMLElement).offsetLeft;
    el.scrollBy({ left: direction * distance });
  }
  return (
    <section className="wrap collection highlights" id="destaques">
      <div id="modelos" className="kicker">
        <i />
        Destaques
      </div>
      <div className="headline">
        <h2>
          Modelos em <em>destaque</em>
        </h2>
        <div className="rail-actions">
          <button onClick={() => step(-1)} aria-label="Modelo anterior">
            <ChevronLeft />
          </button>
          <button onClick={() => step(1)} aria-label="Próximo modelo">
            <ChevronRight />
          </button>
        </div>
      </div>
      <p>
        Compare a potência, a autonomia e os detalhes de cada modelo.{" "}
        <a href="#test-ride">Consulte o test ride.</a>
      </p>
      <div ref={rail} className="feature-grid">
        {catalog.home.featured.map((id) => {
          const p = products.find((p) => p.id === id)!;
          const o = catalog.offers[id],
            sale = onSale(o, day);
          const summary =
            catalog.pages[id].description.split(/(?<=[.!?])\s/)[0];
          return (
            <a className="feature-card card" key={id} href={"/produtos/" + id}>
              <div className="product-image">
                <span>{p.power}</span>
                {(sale || (!o.sale && o.badge)) && <b>Promoção</b>}
                <img src={"/" + id + ".webp"} alt="" loading="lazy" />
              </div>
              <div className="feature-body">
                <small>
                  {p.category} · {p.range}
                </small>
                <h3>{p.name}</h3>
                <p>{summary}</p>
                <div className="feature-bottom">
                  <div>
                    {catalog.showPrices ? (
                      <>
                        {sale && <del>{money(o.price)}</del>}
                        <strong>{money(sale ? o.sale : o.price)}</strong>
                      </>
                    ) : (
                      <strong>Sob consulta</strong>
                    )}
                  </div>
                  <span>
                    Saiba mais <ArrowRight size={16} />
                  </span>
                </div>
              </div>
            </a>
          );
        })}
      </div>
      <div className="center-action">
        <a href="/modelos" className="outline">
          Ver todos os modelos <ArrowRight size={18} />
        </a>
      </div>
    </section>
  );
}
function News({ catalog, day }: Props) {
  const deals = products.filter((p) => {
    const o = catalog.offers[p.id];
    return onSale(o, day) || (!o.sale && o.badge);
  });
  const promo = deals[0];
  return (
    <section id="novidades" className="wrap collection news">
      <div className="kicker">
        <i />
        Novidades
      </div>
      <h2>
        O que acontece na <em>Sfinge</em>
      </h2>
      <div className="updates">
        <a href={promo ? "/promocoes" : "/modelos"}>
          <img
            className={catalog.home.newsImage ? "custom" : ""}
            src={
              catalog.home.newsImage || "/" + (promo?.id || "v29-pro") + ".webp"
            }
            alt=""
            loading="lazy"
          />
          <div>
            <small>{promo ? "Promoções" : "Catálogo"}</small>
            <h3>{promo ? "Ofertas da linha elétrica" : "Linha elétrica"}</h3>
            <span>
              {promo ? "Ver modelos em promoção" : "Conhecer a linha"}{" "}
              <ArrowUpRight />
            </span>
          </div>
        </a>
        <a href="/suporte">
          <img
            className={catalog.home.supportImage ? "custom" : ""}
            src={catalog.home.supportImage || "/v20-mini.webp"}
            alt=""
            loading="lazy"
          />
          <div>
            <small>Assistência própria</small>
            <h3>Uma revisão gratuita</h3>
            <span>
              Como agendar <ArrowUpRight />
            </span>
          </div>
        </a>
      </div>
    </section>
  );
}
function Presentation({ catalog }: { catalog: Catalog }) {
  const id = videoId(catalog.profile.video);
  const [show, set] = useState(false);
  return (
    <section className="wrap collection intro" id="sfinge">
      <div className="kicker">
        <i />
        Apresentação
      </div>
      <h2>
        Conheça a <em>Sfinge</em>
      </h2>
      <div className="intro-text">
        <p>{catalog.profile.about}</p>
        <a className="text-link" href="/institucional">
          Institucional <ArrowRight size={18} />
        </a>
      </div>
      {!id ? (
        <div
          className="video reserved"
          style={
            catalog.home.poster
              ? {
                  backgroundImage:
                    "linear-gradient(#0003,#0009),url(" +
                    catalog.home.poster +
                    ")",
                }
              : undefined
          }
        >
          <img src="/logo-light.png" alt="Sfinge Mobilidade Elétrica" />
          <span>Vídeo de apresentação em breve</span>
        </div>
      ) : show ? (
        <iframe
          className="video"
          src={"https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1"}
          title="Apresentação da Sfinge"
          allow="autoplay; fullscreen"
          allowFullScreen
        />
      ) : (
        <button
          className="video play"
          style={
            catalog.home.poster
              ? {
                  backgroundImage:
                    "linear-gradient(#0003,#0005),url(" +
                    catalog.home.poster +
                    ")",
                }
              : undefined
          }
          aria-label="Reproduzir apresentação da Sfinge"
          onClick={() => set(true)}
        >
          <Play fill="currentColor" />
        </button>
      )}
    </section>
  );
}
function Comparison() {
  const lines = [
    [
      "Velocidade",
      "Assistência até 32 km/h",
      "Até 32 km/h de fabricação",
      "Até 50 km/h de fabricação",
    ],
    [
      "Potência",
      "Até 1.000 W nominais",
      "Até 1.000 W nominais",
      "Até 4.000 W de potência máxima",
    ],
    [
      "Características",
      "Pedal assistido, sem acelerador",
      "Até 70 cm de largura e 1,30 m entre eixos",
      "Duas ou três rodas",
    ],
    ["Habilitação", "Dispensada", "Dispensada", "ACC ou CNH A"],
    ["Placa e registro", "Dispensados", "Dispensados", "Obrigatórios"],
  ];
  return (
    <section className="rules-home" id="regulamentacao">
      <div className="wrap collection">
        <div className="kicker">
          <i />
          Regulamentação
        </div>
        <h2>
          Quando é preciso ter <em>CNH?</em>
        </h2>
        <a
          className="law"
          target="_blank"
          rel="noopener"
          href="https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao9962023.pdf"
        >
          Resolução CONTRAN nº 996/2023 <ArrowUpRight size={16} />
        </a>
        <div
          className="compare"
          role="region"
          aria-label="Comparação das categorias de veículos elétricos"
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                {[
                  "Característica",
                  "Bicicleta elétrica",
                  "Autopropelido",
                  "Ciclomotor elétrico",
                ].map((t) => (
                  <th scope="col" key={t}>
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lines.map(([title, ...cells]) => (
                <tr key={title}>
                  <th scope="row">{title}</th>
                  {cells.map((v, i) => (
                    <td key={i}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Resumo das regras gerais. A classificação depende de todos os
          requisitos técnicos do veículo. Confirme a documentação do modelo e as
          regras locais de circulação.
        </p>
        <a href="/regulamentacao" className="text-link">
          Entender as categorias <ArrowRight size={18} />
        </a>
      </div>
    </section>
  );
}
function Showcase({ catalog }: { catalog: Catalog }) {
  const [index, select] = useState(0),
    start = useRef(0);
  const ids = catalog.home.featured.concat(
    products
      .filter((p) => !catalog.home.featured.includes(p.id))
      .map((p) => p.id),
  );
  return (
    <section
      className="wrap strip"
      aria-label="Galeria Sfinge"
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = start.current - e.changedTouches[0].clientX;
        if (Math.abs(dx) > 48) select((index + Math.sign(dx) + 4) % 4);
      }}
    >
      <div key={index}>
        {ids.slice(index * 3, index * 3 + 3).map((id) => (
          <a href={"/produtos/" + id} key={id}>
            <img
              loading="lazy"
              alt=""
              src={catalog.pages[id].photos[0] || "/" + id + ".webp"}
            />
            <strong>{products.find((p) => p.id === id)?.name}</strong>
          </a>
        ))}
      </div>
      <div>
        {[0, 1, 2, 3].map((n) => (
          <button
            key={n}
            aria-label={"Grupo de fotos " + (n + 1)}
            aria-pressed={n === index}
            onClick={() => select(n)}
          />
        ))}
      </div>
    </section>
  );
}
export function Values({ catalog }: { catalog: Catalog }) {
  return (
    <section className="wrap collection brand-values">
      <div className="kicker">
        <i />
        Institucional
      </div>
      <h2>
        O que <em>nos move</em>
      </h2>
      <div className="grid">
        {(["mission", "vision", "values"] as const).map((key, i) => (
          <div key={key}>
            <h3>{["Missão", "Visão", "Valores"][i]}</h3>
            <p>{catalog.home[key]}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
export default function Home({ catalog, day }: Props) {
  return (
    <>
      <div id="iniciofala">
        <Hero catalog={catalog} />
      </div>
      <Highlights catalog={catalog} day={day} />
      <News catalog={catalog} day={day} />
      <section
        id="test-ride"
        className="drive"
        style={
          catalog.home.rideImage
            ? {
                backgroundImage:
                  "linear-gradient(#0007,#000a),url(" +
                  catalog.home.rideImage +
                  ")",
              }
            : undefined
        }
      >
        <div className="wrap">
          <div className="kicker">
            <i />
            Experiência Sfinge
          </div>
          <h2>
            Test <em>ride</em>
          </h2>
          <p>
            {catalog.home.rideText ||
              (catalog.profile.testRide
                ? "Escolha um modelo e combine uma data com a equipe."
                : "Quer experimentar antes de escolher? Consulte a disponibilidade com a equipe.")}
          </p>
          <a className="primary" href="/test-ride">
            {catalog.profile.testRide
              ? "Solicitar test ride"
              : "Consultar test ride"}
            <ArrowRight size={18} />
          </a>
        </div>
      </section>
      <Presentation catalog={catalog} />
      <Comparison />
      <Showcase catalog={catalog} />
      <Visit catalog={catalog} />
    </>
  );
}
