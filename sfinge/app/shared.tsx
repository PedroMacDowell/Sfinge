"use client";
import { useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  BatteryCharging,
  Zap,
  Gauge,
  ShieldCheck,
  Wrench,
  BadgeCheck,
  Plus,
  Tag,
} from "lucide-react";
import {
  products,
  backdrop,
  money,
  onSale,
  type Catalog,
  type Product,
  type Offer,
} from "@/lib/catalog";

function WhatsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
      width="21"
      height="21"
    >
      <path
        fillRule="evenodd"
        d="M12 1.5A10.4 10.4 0 0 0 3 17.1L1.5 22.8l5.8-1.5A10.4 10.4 0 1 0 12 1.5Zm0 1.9a8.55 8.55 0 1 1-4.4 15.9l-3.5.9.9-3.4A8.55 8.55 0 0 1 12 3.4Z"
      />
      <path d="M8.1 7.2c.2-.2.5-.3 1.1-.3.4 0 .5.2.7.6l1 2.1c.3.6-.5 1.2-1 1.8.9 1.7 2 2.6 3.7 3.3.3.1.5 0 .7-.2l1-1.3c.2-.2.4-.2.7-.1l2.3 1.1c.5.2.3 1.6-.2 2.2-.7.9-2.1 1.3-3.1 1.1-3.5-.7-6.3-3.4-7.6-6-1-1.9-.4-3.3.7-4.3Z" />
    </svg>
  );
}
const benefits = [
  [ShieldCheck, "1 ano de garantia", "Motor, módulo e bateria"],
  [BadgeCheck, "1 revisão gratuita", "Para o seu modelo Sfinge"],
  [Wrench, "Assistência técnica própria", "Atendimento especializado"],
] as const;
const faq = [
  [
    "Qual é o alcance de cada modelo?",
    "Na linha Sfinge, a autonomia informada vai de 45 km na V20 Mini a 120 km na V29 Pro, com duas baterias. O alcance real varia com o peso, o trajeto e o modo de condução.",
  ],
  [
    "O que a garantia cobre?",
    "O motor, o módulo e a bateria têm um ano de garantia. A Sfinge também oferece uma revisão gratuita e assistência técnica própria.",
  ],
  [
    "Como agendo a revisão gratuita?",
    "Fale com a equipe pelo WhatsApp e informe o modelo e a data da compra para combinar o atendimento.",
  ],
  [
    "Como posso comprar?",
    "Abra a ficha do modelo e toque no botão do WhatsApp. A equipe da Sfinge confirma a disponibilidade, as cores e as condições pelo WhatsApp.",
  ],
];
function Specs({ p }: { p: Product }) {
  return (
    <div className="specs">
      <div>
        <Zap />
        <span>
          <strong>{p.power}</strong>Potência
        </span>
      </div>
      <div>
        <BatteryCharging />
        <span>
          <strong>{p.range.replace("Até ", "")}</strong>Autonomia
        </span>
      </div>
      <div>
        <Gauge />
        <span>
          <strong>32 km/h</strong>Velocidade máx.
        </span>
      </div>
    </div>
  );
}
function Hero({ catalog }: { catalog: Catalog }) {
  const [index, setIndex] = useState(0);
  const touch = useRef({ x: 0, y: 0 });
  const { slides } = catalog,
    slide = slides[index],
    p = products.find((item) => item.id === slide.id)!;
  const move = (by: number) =>
    setIndex((v) => (v + by + slides.length) % slides.length);
  const [start, ...rest] = p.name.split(" ");
  const bg = backdrop(slide);
  return (
    <section
      className="hero"
      aria-label="Modelos em destaque"
      aria-roledescription="carrossel"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
      onTouchStart={(e) => {
        touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        const dx = touch.current.x - e.changedTouches[0].clientX;
        if (
          Math.abs(dx) > 55 &&
          Math.abs(dx) >
            Math.abs(touch.current.y - e.changedTouches[0].clientY) * 1.4
        )
          move(Math.sign(dx));
      }}
    >
      <div className="scene" key={bg + p.id}>
        <img
          className="background"
          src={bg}
          fetchPriority="high"
          alt={
            bg === "/hero.webp" ? "Sfinge V29 Pro em cenário ilustrativo" : ""
          }
        />
        {bg !== "/hero.webp" && (
          <img className="subject" src={"/" + p.id + ".webp"} alt={p.name} />
        )}
      </div>
      <div className="wrap hero-content">
        <div className="pitch" aria-live="polite" key={p.id}>
          <div className="kicker">
            <i />
            {p.category === "Bicicletas"
              ? "Bicicleta elétrica"
              : p.category === "Scooters"
                ? "Scooter elétrica"
                : "Triciclo elétrico"}
          </div>
          <h1 className={p.name.length > 6 ? "long" : ""}>
            {start} <em>{rest.join(" ")}</em>
          </h1>
          <Specs p={p} />
          <a className="primary" href={"/produtos/" + p.id}>
            Conhecer modelo
          </a>
        </div>
        <div className="pager">
          <button
            className="circle"
            onClick={() => move(-1)}
            aria-label="Destaque anterior"
          >
            <ChevronLeft />
          </button>
          <button
            className="circle"
            onClick={() => move(1)}
            aria-label="Próximo destaque"
          >
            <ChevronRight />
          </button>
          <div className="progress">
            <b>0{index + 1}</b>
            {slides.map((s, i) => (
              <button
                key={i}
                aria-label={
                  "Mostrar " + products.find((p) => p.id === s.id)?.name
                }
                aria-current={index === i}
                onClick={() => setIndex(i)}
              />
            ))}
            <span>03</span>
          </div>
        </div>
      </div>
    </section>
  );
}
function Price({
  offer: o,
  day,
  detail = false,
}: {
  offer: Offer;
  day: string;
  detail?: boolean;
}) {
  const promo = onSale(o, day);
  return (
    <div className="price">
      {promo && <del>{money(o.price)}</del>}
      <strong>{money(promo ? o.sale : o.price)}</strong> à vista
      {!promo && o.monthly > 0 && (
        <span>12x de {money(o.monthly)} sem juros</span>
      )}
      {detail && !promo && o.extended > 0 && (
        <span>ou 21x de {money(o.extended)}</span>
      )}
      {detail && !promo && o.pix > 0 && (
        <span className="discount">
          <Tag size={17} />
          {money(o.pix)} de desconto no Pix
        </span>
      )}
      {detail && promo && o.end && (
        <span>Oferta até {o.end.split("-").reverse().join("/")}</span>
      )}
    </div>
  );
}

function Benefits() {
  return (
    <aside className="benefits">
      <div className="wrap">
        {benefits.map(([Icon, title, sub]) => (
          <div key={title}>
            <Icon />
            <div>
              <strong>{title}</strong>
              <span>{sub}</span>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

function FAQ() {
  return (
    <section className="wrap faq" id="duvidas">
      <h2>
        Dúvidas <em>frequentes</em>
      </h2>
      <div>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Plus />
            </summary>
            <p>{a}</p>
          </details>
        ))}
        <a className="text-link" href="/regulamentacao">
          Preciso de CNH? Ver regras de circulação →
        </a>
      </div>
    </section>
  );
}
export { WhatsIcon, Hero, Price, Specs, Benefits, FAQ };
