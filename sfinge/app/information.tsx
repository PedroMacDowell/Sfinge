"use client";
import { useState, useEffect } from "react";
import {
  MapPin,
  ArrowRight,
  Wrench,
  ShieldCheck,
  Bike,
  BookOpen,
  Play,
  Truck,
} from "lucide-react";
import { type Catalog, products, whats, today } from "@/lib/catalog";
import { videoId } from "@/lib/content";
import { WhatsIcon } from "./shared";
type Props = { catalog: Catalog };
const wa = (catalog: Catalog, text: string) =>
  "https://wa.me/" +
  catalog.phone +
  "?text=" +
  encodeURIComponent("Olá, Sfinge! " + text);
export function About({ catalog, full = false }: Props & { full?: boolean }) {
  const [show, play] = useState(false);
  const id = videoId(catalog.profile.video);
  const Heading = full ? "h1" : "h2";
  return (
    <>
      <section id="sfinge">
        <div className="wrap about">
          <img loading="lazy" src="/v8-pro.webp" alt="Sfinge V8 Pro" />
          <div>
            <div className="kicker">
              <i />A Sfinge
            </div>
            <Heading className={full ? "page-heading" : ""}>
              Energia que <em>move você</em>
            </Heading>
            <p>{catalog.profile.about}</p>
            <a className="primary" href={full ? "/modelos" : "/institucional"}>
              {full ? "Explorar modelos" : "Conheça a Sfinge"}
              <ArrowRight size={19} />
            </a>
          </div>
        </div>
      </section>
      {full && id && (
        <section className="wrap collection">
          <h2>
            Conheça a <em>Sfinge</em>
          </h2>
          {show ? (
            <iframe
              className="video"
              src={
                "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1"
              }
              title="Vídeo da Sfinge"
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          ) : (
            <button className="video play" onClick={() => play(true)}>
              <Play />
              Reproduzir vídeo
            </button>
          )}
        </section>
      )}
    </>
  );
}
export function Visit({ catalog, full = false }: Props & { full?: boolean }) {
  const { address, hours, email } = catalog.profile;
  const query = encodeURIComponent(address.replace(/,?\s*CEP\s*\d{5}-?\d{3}\s*$/i, "").trim());
  const Heading = full ? "h1" : "h2";
  return (
    <section className="visit" id="loja">
      <div className="wrap split">
        <div>
          <div className="kicker">
            <i />
            Nossa loja
          </div>
          <Heading className={full ? "page-heading" : ""}>
            Venha nos <em>visitar</em>
          </Heading>
          {address && <p>{address}</p>}
          {hours && <p>{hours}</p>}
          {email && (
            <p>
              <a href={"mailto:" + email}>{email}</a>
            </p>
          )}
          <p className="with-icon">
            <Truck />
            Entregamos em todo o RJ
          </p>
          <a
            className="outline"
            href={
              address
                ? "https://www.google.com/maps/search/?api=1&query=" + query
                : wa(
                    catalog,
                    "Podem me informar o endereço e o horário da loja?",
                  )
            }
            target="_blank"
            rel="noopener"
          >
            <MapPin size={18} />
            {address ? "Abrir no Maps" : "Consultar localização"}
          </a>
        </div>
        {address ? (
          <iframe
            loading="lazy"
            title="Localização da loja no Google Maps"
            className="map"
            referrerPolicy="no-referrer"
            src={"https://www.google.com/maps?q=" + query + "&output=embed"}
          />
        ) : (
          <div className="invite">
            <div>
              <MapPin />
              <h3>Atendimento Sfinge</h3>
              <p>
                Fale com a nossa equipe para escolher um modelo ou combinar sua
                visita à loja.
              </p>
              <a
                className="text-link"
                href={whats(catalog.phone)}
                target="_blank"
                rel="noopener"
              >
                Falar pelo WhatsApp <ArrowRight size={18} />
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
export function Ride({ catalog }: Props) {
  const [model, select] = useState(products[0].id),
    [date, set] = useState("");
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("modelo");
    if (id && products.some((p) => p.id === id)) select(id);
  }, []);
  const p = products.find((p) => p.id === model)!;
  const enabled = catalog.profile.testRide;
  const message = enabled
    ? "Gostaria de solicitar um test ride do modelo " +
      p.name +
      (date ? " em " + date.split("-").reverse().join("/") : "") +
      ". Podem confirmar a disponibilidade?"
    : "Vocês oferecem test ride do modelo " + p.name + "?";
  return (
    <section className="wrap split ride">
      <div>
        <div className="kicker">
          <i />
          Experiência Sfinge
        </div>
        <h1 className="page-heading">
          Test <em>ride</em>
        </h1>
        <p>
          {enabled
            ? "Escolha o modelo e sugira uma data. O agendamento depende da confirmação da equipe pelo WhatsApp."
            : "Escolha o modelo e pergunte à equipe se há test ride disponível."}
        </p>
        <form
          action={"https://wa.me/" + catalog.phone}
          method="get"
          target="_blank"
          rel="noopener"
        >
          <label>
            Modelo
            <select value={model} onChange={(e) => select(e.target.value)}>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          {enabled && (
            <label>
              Data de preferência (opcional)
              <input
                type="date"
                min={today()}
                value={date}
                onChange={(e) => set(e.target.value)}
              />
            </label>
          )}
          <input type="hidden" name="text" value={"Olá, Sfinge! " + message} />
          <button className="primary">
            <WhatsIcon />
            {enabled ? "Solicitar pelo WhatsApp" : "Consultar disponibilidade"}
          </button>
        </form>
      </div>
      <div className="preview">
        <img src={"/" + p.id + ".webp"} alt={p.name} />
        <a href={"/produtos/" + p.id} className="text-link">
          Conhecer {p.name} <ArrowRight size={18} />
        </a>
      </div>
    </section>
  );
}
export function Support({ catalog }: Props) {
  const options = [
    [
      Wrench,
      "Assistência técnica",
      "Conte o que aconteceu e informe o modelo para combinar o atendimento.",
      "Preciso de assistência técnica para o meu modelo Sfinge.",
    ],
    [
      ShieldCheck,
      "Garantia",
      "Motor, módulo e bateria têm um ano de garantia. Tenha em mãos o comprovante de compra.",
      "Gostaria de consultar a garantia do meu modelo.",
    ],
    [
      Bike,
      "Revisão gratuita",
      "Você tem direito a uma revisão gratuita. Informe o modelo e a data da compra para agendar.",
      "Gostaria de agendar a revisão gratuita.",
    ],
  ] as const;
  return (
    <section className="wrap collection support">
      <div className="kicker">
        <i />
        Pós-venda
      </div>
      <h1 className="page-heading">
        Como podemos <em>ajudar?</em>
      </h1>
      <div className="grid">
        {options.map(([Icon, title, text, msg]) => (
          <div key={title}>
            <Icon />
            <h3>{title}</h3>
            <p>{text}</p>
            <a
              className="text-link"
              href={wa(catalog, msg)}
              target="_blank"
              rel="noopener"
            >
              Falar com a equipe <ArrowRight size={17} />
            </a>
          </div>
        ))}
      </div>
      <a className="outline" href="/regulamentacao">
        <BookOpen size={19} />
        CNH e circulação
      </a>
    </section>
  );
}
export function Rules({ catalog }: Props) {
  return (
    <section className="wrap collection rules">
      <div className="kicker">
        <i />
        Guia de mobilidade
      </div>
      <h1 className="page-heading">
        Preciso de <em>CNH?</em>
      </h1>
      <p>
        Depende das características técnicas do veículo. O nome comercial e a
        velocidade indicada no painel, por si só, não definem a categoria.
        Confira a documentação do modelo antes de circular.
      </p>
      <h3>Bicicleta elétrica</h3>
      <p>
        Na regra geral, tem duas rodas, motor auxiliar de até 1.000 W de
        potência nominal e assistência até 32 km/h. O motor auxilia a pedalada,
        sem acelerador ou outro dispositivo manual para variar a potência.
      </p>
      <h3>Equipamento de mobilidade individual autopropelido</h3>
      <p>
        Entre os critérios gerais estão potência nominal de até 1.000 W,
        velocidade máxima de fabricação de até 32 km/h, largura de até 70 cm e
        distância entre eixos de até 130 cm.
      </p>
      <p>
        Quando atendem a todos os requisitos de suas categorias, bicicletas
        elétricas e equipamentos autopropelidos dispensam habilitação, registro,
        licenciamento e placa. A circulação depende também das regras locais.
      </p>
      <h3>Ciclomotor elétrico</h3>
      <p>
        Veículo de duas ou três rodas enquadrado como ciclomotor, com potência
        máxima de até 4 kW e velocidade máxima de fabricação de até 50 km/h.
        Exige registro, licenciamento, placa e Autorização para Conduzir
        Ciclomotor (ACC) ou CNH categoria A.
      </p>
      <p>
        Consulte a{" "}
        <a
          href="https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao9962023.pdf"
          target="_blank"
          rel="noopener"
        >
          Resolução CONTRAN nº 996/2023
        </a>
        , o{" "}
        <a
          href="https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao9962023Anexo.pdf"
          target="_blank"
          rel="noopener"
        >
          anexo de classificação
        </a>{" "}
        e as orientações do órgão de trânsito da sua cidade.
      </p>
      <a
        className="primary"
        target="_blank"
        rel="noopener"
        href={wa(catalog, "Quero conferir a documentação de um modelo.")}
      >
        Consultar documentação
      </a>
    </section>
  );
}
export function Footer({ catalog }: Props) {
  const { email, hours, address, careers } = catalog.profile;
  return (
    <footer>
      <div className="wrap footer-grid">
        <div>
          <a href="/">
            <img className="logo" src="/logo-light.png" alt="Sfinge" />
          </a>
          <a
            href="https://www.instagram.com/sfingeoficial/"
            target="_blank"
            rel="noopener"
          >
            @sfingeoficial
          </a>
        </div>
        <div>
          <strong>Explore</strong>
          <a href="/modelos">Modelos</a>
          <a href="/promocoes">Promoções</a>
          <a href="/test-ride">Test ride</a>
          <a href="/institucional">A Sfinge</a>
        </div>
        <div>
          <strong>Suporte</strong>
          <a href="/suporte">Assistência e garantia</a>
          <a href="/duvidas">Dúvidas frequentes</a>
          <a href="/regulamentacao">CNH e circulação</a>
          {careers && (
            <a href={"mailto:" + careers + "?subject=Currículo"}>
              Trabalhe conosco
            </a>
          )}
        </div>
        <div>
          <strong>Contato</strong>
          <a
            href={whats(catalog.phone)}
            target="_blank"
            rel="noopener"
            className="with-icon"
          >
            <WhatsIcon />
            {catalog.phone.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3")}
          </a>
          {email && <a href={"mailto:" + email}>{email}</a>}
          <a href="/loja">{address || "Nossa loja"}</a>
          {hours && <span>{hours}</span>}
        </div>
      </div>
    </footer>
  );
}
