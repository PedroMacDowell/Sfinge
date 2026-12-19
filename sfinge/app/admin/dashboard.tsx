"use client";
import { useEffect, useState } from "react";
import { videoId } from "@/lib/content";
import { Camera, ImagePlus, Store, Tag, Check } from "lucide-react";
import {
  type Catalog,
  type Offer,
  products,
  backdrop,
  money,
  today,
  onSale,
} from "@/lib/catalog";

const headers = { "X-Sfinge": "admin" };
function Unlock() {
  const [message, set] = useState("");
  return (
    <form
      className="panel login"
      onSubmit={async (e) => {
        e.preventDefault();
        const body = String(new FormData(e.currentTarget).get("key"));
        set("Validando…");
        try {
          const res = await fetch("/api/acesso", {
            method: "POST",
            headers,
            body,
          });
          if (res.ok) location.reload();
          else set("Chave inválida. Confira o código de acesso.");
        } catch {
          set("Falha de conexão. Tente novamente.");
        }
      }}
    >
      <h2>Painel Sfinge</h2>
      <p>Informe sua chave para gerenciar a loja.</p>
      <label>
        Chave de acesso
        <input type="password" required name="key" autoComplete="off" />
      </label>
      <button className="primary">Entrar no painel</button>
      <p role="status">{message}</p>
    </form>
  );
}
function Amount({
  value,
  title,
  set,
  min = 0,
}: {
  value: number;
  title: string;
  set: (n: number) => void;
  min?: number;
}) {
  return (
    <label>
      {title}
      <input
        type="number"
        min={min}
        step="0.01"
        max="999999.99"
        inputMode="decimal"
        placeholder="0,00"
        required={min > 0}
        defaultValue={value ? value / 100 : undefined}
        onChange={(e) => set(Math.round(Number(e.target.value) * 100))}
      />
    </label>
  );
}
export default function Dashboard({ initial }: { initial: Catalog | null }) {
  if (!initial) return <Unlock />;
  return <Editor initial={initial} />;
}
function Editor({ initial }: { initial: Catalog }) {
  const [data, setData] = useState(initial),
    [tab, setTab] = useState(0),
    [id, select] = useState(products[0].id);
  const [busy, loading] = useState(false),
    [msg, status] = useState(""),
    [dirty, change] = useState(false);
  const o = data.offers[id];
  const date = today();
  const [reset, refresh] = useState(0);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function update(patch: Partial<Catalog>) {
    setData((prev) => ({ ...prev, ...patch }));
    change(true);
    status("");
  }
  function edit(patch: Partial<Offer>) {
    update({ offers: { ...data.offers, [id]: { ...o, ...patch } } });
  }
  function slide(i: number, patch: Partial<Catalog["slides"][number]>) {
    update({
      slides: data.slides.map((item, n) =>
        n === i ? { ...item, ...patch } : item,
      ),
    });
  }
  const page = data.pages[id];
  function patchPage(patch: Partial<typeof page>) {
    update({ pages: { ...data.pages, [id]: { ...page, ...patch } } });
  }
  function profile(patch: Partial<Catalog["profile"]>) {
    update({ profile: { ...data.profile, ...patch } });
  }
  async function upload(
    file: File,
    i:
      | number
      | "gallery"
      | "poster"
      | "rideImage"
      | "newsImage"
      | "supportImage",
  ) {
    if (file.size > 5242880) return status("Use uma imagem de até 5 MB.");
    loading(true);
    status("Enviando imagem…");
    try {
      await createImageBitmap(file).then((img) => img.close());
      const res = await fetch("/api/fundo", {
        method: "POST",
        body: file,
        headers,
      });
      if (!res.ok) throw Error();
      const { url } = (await res.json()) as { url: string };
      if (i === "gallery") patchPage({ photos: [...page.photos, url] });
      else if (typeof i === "string")
        update({ home: { ...data.home, [i]: url } });
      else slide(i, { background: url });
    } catch {
      status("Não foi possível enviar. Use uma imagem JPG, PNG ou WebP.");
    } finally {
      loading(false);
    }
  }
  async function save() {
    if (
      !data.home.mission.trim() ||
      !data.home.vision.trim() ||
      !data.home.values.trim()
    ) {
      setTab(2);
      return status("Preencha missão, visão e valores.");
    }
    const invalid = products.find((p) => {
      const a = data.offers[p.id];
      return (
        [a.price, a.sale, a.pix, a.monthly, a.extended].some(
          (n) => n < 0 || n > 99999999,
        ) ||
        a.price <= 0 ||
        a.sale >= a.price ||
        a.pix >= a.price ||
        (a.start && a.end && a.start > a.end)
      );
    });
    if (invalid) {
      setTab(0);
      select(invalid.id);
      return status(
        "Confira " +
          invalid.name +
          ". O preço promocional e o desconto devem ser menores que o preço normal. Confira também as datas.",
      );
    }
    if (
      (data.profile.video && !videoId(data.profile.video)) ||
      [data.profile.email, data.profile.careers].some(
        (v) => v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      )
    ) {
      setTab(2);
      return status("Confira o link do YouTube e os e-mails.");
    }
    if (!/^55[1-9]\d{9,10}$/.test(data.phone)) {
      setTab(2);
      return status("Informe o número com 55 e DDD.");
    }
    loading(true);
    status("Salvando…");
    try {
      const res = await fetch("/api/catalogo", {
        headers: { ...headers, "Content-Type": "application/json" },
        method: "PUT",
        body: JSON.stringify(data),
      });
      const result = (await res.json()) as Catalog & { error?: string };
      if (!res.ok) return status(result.error || "Não foi possível salvar.");
      setData(result);
      change(false);
      status("Alterações salvas na loja.");
    } catch {
      status("Falha ao salvar. Confira sua conexão e tente de novo.");
    } finally {
      loading(false);
    }
  }
  return (
    <div className="wrap manager">
      <button
        className="logout"
        onClick={async () => {
          if (dirty && !confirm("Sair sem salvar as alterações?")) return;
          try {
            const res = await fetch("/api/acesso", {
              method: "DELETE",
              headers,
            });
            if (!res.ok) throw Error();
            change(false);
            window.location.replace("/admin");
          } catch {
            status("Não foi possível sair. Tente de novo.");
          }
        }}
      >
        Sair do painel
      </button>
      <h2>
        Painel <em>Sfinge</em>
      </h2>
      <div className="tabs">
        {[
          "Preços e promoções",
          "Banners e destaques",
          "Loja e contato",
          "Fotos e textos",
        ].map((label, i) => (
          <button
            key={label}
            aria-pressed={tab === i}
            onClick={() => setTab(i)}
          >
            {
              [
                <Tag key="tag" />,
                <ImagePlus key="im" />,
                <Store key="st" />,
                <Camera key="cam" />,
              ][i]
            }
            {label}
          </button>
        ))}
      </div>
      <fieldset disabled={busy}>
        {tab === 0 && (
          <label className="panel visibility">
            <div>
              <strong>Exibir preços na loja</strong>
              <p>
                {data.showPrices
                  ? "Os clientes veem os valores, as parcelas e os descontos."
                  : "Os clientes consultam os preços pelo WhatsApp. Os valores continuam salvos."}
              </p>
            </div>
            <span className="switch">
              <span>{data.showPrices ? "Ativado" : "Desativado"}</span>
              <input
                type="checkbox"
                role="switch"
                aria-label="Exibir preços na loja"
                checked={data.showPrices}
                onChange={(e) => update({ showPrices: e.target.checked })}
              />
            </span>
          </label>
        )}

        {tab === 0 && (
          <div className="columns">
            <div className="panel list">
              {products.map((p) => (
                <button
                  key={p.id}
                  aria-pressed={p.id === id}
                  onClick={() => select(p.id)}
                >
                  <img src={"/" + p.id + ".webp"} alt="" />
                  <span>
                    {p.name}
                    <small>{money(data.offers[p.id].price)}</small>
                  </span>
                  {id === p.id && <Check />}
                </button>
              ))}
            </div>
            <div className="panel edit" key={id}>
              <label>
                Modelo
                <select value={id} onChange={(e) => select(e.target.value)}>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <h3>Condições de venda</h3>
              <div className="fields">
                <Amount
                  title="Preço à vista (R$)"
                  value={o.price}
                  min={0.01}
                  set={(price) => edit({ price })}
                />
                <Amount
                  title="Desconto no Pix (R$)"
                  value={o.pix}
                  set={(pix) => edit({ pix })}
                />
                <Amount
                  title="Parcela de 12x sem juros (R$)"
                  value={o.monthly}
                  set={(monthly) => edit({ monthly })}
                />
                <Amount
                  title="Parcela de 21x (R$)"
                  value={o.extended}
                  set={(extended) => edit({ extended })}
                />
              </div>
              <p>
                As parcelas são independentes do preço. Revise os valores ao
                mudar o preço ou deixe em branco para ocultar.
              </p>
              <hr />
              <h3>Promoção</h3>
              <div className="fields">
                <Amount
                  key={reset}
                  title="Preço promocional à vista (R$)"
                  value={o.sale}
                  set={(sale) => edit({ sale })}
                />
                <label className="check">
                  <input
                    type="checkbox"
                    checked={o.badge}
                    onChange={(e) => edit({ badge: e.target.checked })}
                  />{" "}
                  Destacar oferta de catálogo
                </label>
                <label>
                  Início
                  <input
                    type="date"
                    value={o.start}
                    onChange={(e) => edit({ start: e.target.value })}
                  />
                </label>
                <label>
                  Fim (inclusive)
                  <input
                    type="date"
                    value={o.end}
                    onChange={(e) => edit({ end: e.target.value })}
                  />
                </label>
              </div>
              <p>
                Sem datas, o preço promocional vale até ser removido. Durante a
                campanha, as parcelas e o desconto no Pix ficam ocultos. O
                destaque de catálogo exibe o selo sem mudar o preço quando não
                há campanha cadastrada.
              </p>
              <div className="promo-state">
                {o.sale
                  ? onSale(o, date)
                    ? "Em promoção por " + money(o.sale)
                    : o.start > date
                      ? "Campanha agendada"
                      : "Campanha encerrada"
                  : o.badge
                    ? "Oferta de catálogo"
                    : "Sem promoção"}
                {(o.sale > 0 || o.badge) && (
                  <button
                    onClick={() => {
                      edit({ sale: 0, badge: false, start: "", end: "" });
                      refresh(reset + 1);
                    }}
                  >
                    Remover promoção
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
        {tab === 1 && (
          <div className="panel banners">
            <h3>Modelos em destaque</h3>
            <p>
              Defina a ordem dos seis modelos da página inicial. Ao escolher um
              modelo já em destaque, os dois trocam de posição.
            </p>
            <div className="fields home-edit">
              {data.home.featured.map((v, i) => (
                <label key={i}>
                  Posição {i + 1}
                  <select
                    value={v}
                    onChange={(e) => {
                      const featured = [...data.home.featured];
                      const other = featured.indexOf(e.target.value);
                      if (other >= 0) featured[other] = v;
                      featured[i] = e.target.value;
                      update({ home: { ...data.home, featured } });
                    }}
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <h3>Banners da página inicial</h3>
            <p>
              Escolha o modelo e envie uma imagem de fundo sem texto ou veículo.
              A loja sobrepõe a foto do catálogo. Use uma imagem horizontal de
              2.000 × 800 pixels, em JPG, PNG ou WebP, até 5 MB.
            </p>
            {data.slides.map((item, i) => {
              const bg = backdrop(item);
              return (
                <div className="banner" key={i}>
                  <div
                    className="preview"
                    style={{ backgroundImage: 'url("' + bg + '")' }}
                  >
                    {bg !== "/hero.webp" && (
                      <img alt="" src={"/" + item.id + ".webp"} />
                    )}
                    <b>{products.find((p) => p.id === item.id)?.name}</b>
                  </div>
                  <div>
                    <label>
                      Modelo do banner {i + 1}
                      <select
                        value={item.id}
                        onChange={(e) => slide(i, { id: e.target.value })}
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Trocar fundo
                      <input
                        type="file"
                        accept="image/png,image/webp,image/jpeg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) upload(file, i);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {item.background && (
                      <button onClick={() => slide(i, { background: "" })}>
                        Restaurar fundo original
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {tab === 3 && (
          <div className="panel edit">
            <h3>Ficha do modelo</h3>
            <label>
              Modelo
              <select value={id} onChange={(e) => select(e.target.value)}>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Descrição
              <textarea
                rows={4}
                maxLength={900}
                value={page.description}
                onChange={(e) => patchPage({ description: e.target.value })}
              />
            </label>
            <label>
              Cores informadas
              <input
                maxLength={160}
                value={page.colors}
                onChange={(e) => patchPage({ colors: e.target.value })}
              />
            </label>
            <h3>Galeria</h3>
            <p>
              A foto do catálogo é a capa. Adicione até seis fotos em JPG, PNG
              ou WebP, com até 5 MB cada.
            </p>
            <div className="photo-list">
              <div>
                <img alt="Capa" src={"/" + id + ".webp"} />
                Capa
              </div>
              {page.photos.map((src, n) => (
                <div key={src}>
                  <img src={src} alt={"Foto " + (n + 1)} />
                  <button
                    onClick={() =>
                      patchPage({
                        photos: page.photos.filter((v) => v !== src),
                      })
                    }
                  >
                    Remover
                  </button>
                </div>
              ))}
            </div>
            {page.photos.length < 6 && (
              <label>
                Adicionar foto
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) upload(file, "gallery");
                    e.target.value = "";
                  }}
                />
              </label>
            )}
            <a href={"/produtos/" + id} target="_blank" rel="noopener">
              Ver ficha publicada ↗
            </a>
          </div>
        )}
        {tab === 2 && (
          <div className="panel edit">
            <h3>WhatsApp de vendas</h3>
            <label>
              Número com código do país e DDD
              <input
                type="tel"
                value={data.phone}
                onChange={(e) =>
                  update({ phone: e.target.value.replace(/\D/g, "") })
                }
              />
            </label>
            <p>Todos os botões de atendimento usam esse número.</p>
            <h3>Informações da loja</h3>
            <p>
              Preencha os dados que deseja publicar. O endereço também ativa o
              mapa.
            </p>
            {(
              [
                ["address", "Endereço completo", 300],
                ["hours", "Horário de atendimento", 180],
                ["email", "E-mail de atendimento", 180],
                ["careers", "E-mail para currículos", 180],
                ["video", "Link do vídeo institucional no YouTube", 300],
              ] as const
            ).map(([field, label, limit]) => (
              <label key={field}>
                {label}
                <input
                  type={
                    field === "email" || field === "careers" ? "email" : "text"
                  }
                  maxLength={limit}
                  value={data.profile[field]}
                  onChange={(e) => profile({ [field]: e.target.value })}
                  onBlur={(e) => profile({ [field]: e.target.value.trim() })}
                />
              </label>
            ))}
            <label>
              Sobre a Sfinge
              <textarea
                maxLength={1500}
                rows={5}
                value={data.profile.about}
                onChange={(e) => profile({ about: e.target.value })}
              />
            </label>
            {(["mission", "vision", "values"] as const).map((k, i) => (
              <label key={k}>
                {["Missão", "Visão", "Valores"][i]}
                <textarea
                  rows={4}
                  maxLength={500}
                  value={data.home[k]}
                  onChange={(e) =>
                    update({ home: { ...data.home, [k]: e.target.value } })
                  }
                />
              </label>
            ))}
            <h3>Test ride e apresentação</h3>
            <p>
              A capa ocupa o espaço da apresentação até que você informe um link
              do YouTube. Use imagens horizontais de até 5 MB.
            </p>
            <label>
              Chamada do test ride
              <textarea
                rows={3}
                value={data.home.rideText}
                maxLength={280}
                placeholder="Deixe em branco para usar o texto padrão"
                onChange={(e) =>
                  update({ home: { ...data.home, rideText: e.target.value } })
                }
              />
            </label>
            {(
              [
                ["rideImage", "Foto de fundo do test ride"],
                ["poster", "Capa do vídeo de apresentação"],
                ["newsImage", "Foto de novidades"],
                ["supportImage", "Foto de assistência"],
              ] as const
            ).map(([key, title]) => (
              <div className="media-field" key={key}>
                <label>
                  {title}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) upload(f, key);
                      e.target.value = "";
                    }}
                  />
                </label>
                {data.home[key] && (
                  <div>
                    <img src={data.home[key]} alt={title} />
                    <button
                      onClick={() =>
                        update({ home: { ...data.home, [key]: "" } })
                      }
                    >
                      Restaurar imagem padrão
                    </button>
                  </div>
                )}
              </div>
            ))}
            <label className="ride-check">
              <input
                type="checkbox"
                checked={data.profile.testRide}
                onChange={(e) => profile({ testRide: e.target.checked })}
              />
              Receber pedidos de test ride pelo WhatsApp
            </label>
            <p>
              Quando desativado, o cliente pode apenas perguntar se há test
              ride. A equipe confirma os pedidos diretamente com o cliente.
            </p>
          </div>
        )}
      </fieldset>
      <div className="save">
        <span role="status">
          {msg || (dirty ? "Alterações pendentes" : "")}
        </span>
        <button className="primary" onClick={save} disabled={busy || !dirty}>
          Salvar alterações
        </button>
      </div>
    </div>
  );
}
