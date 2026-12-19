"use client";
import { useEffect, useState, type FormEvent } from "react";
import type { Catalog } from "@/lib/catalog";
import type { SecurityOverview } from "@/lib/security";

const when = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});
const kinds: Record<string, string> = {
  entrou: "Entrou",
  recusado: "Acesso recusado",
  autorizou: "Autorizou",
  removeu: "Removeu",
  encerrou: "Encerrou a sessão de",
};
const loading = "Carregando…";
type Reply = SecurityOverview & { error?: string; catalog?: Catalog };

export default function Security({
  version,
  dirty,
  restored,
}: {
  version: number;
  dirty: boolean;
  restored: (catalog: Catalog) => void;
}) {
  const [info, setInfo] = useState<SecurityOverview | null>(null);
  const [message, say] = useState(loading);
  const [busy, setBusy] = useState(false);

  // Recarrega quando o catálogo é salvo, para o histórico acompanhar.
  useEffect(() => {
    let active = true;
    fetch("/api/seguranca")
      .then(async (res) => {
        if (!res.ok) throw Error();
        const reply = (await res.json()) as Reply;
        if (!active) return;
        setInfo(reply);
        say((text) => (text === loading ? "" : text));
      })
      .catch(() => {
        if (active)
          say("Não foi possível carregar. Entre de novo no painel e tente outra vez.");
      });
    return () => {
      active = false;
    };
  }, [version]);

  async function send(body: object, done: string) {
    setBusy(true);
    say("Salvando…");
    try {
      const res = await fetch("/api/seguranca", {
        method: "POST",
        headers: { "X-Sfinge": "admin", "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const reply = (await res.json()) as Reply;
      if (!res.ok) {
        say(reply.error ?? "Não foi possível concluir.");
        return false;
      }
      setInfo(reply);
      if (reply.catalog) restored(reply.catalog);
      say(done);
      return true;
    } catch {
      say("Falha de conexão. Tente novamente.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function authorize(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = String(new FormData(form).get("email"));
    if (await send({ action: "autorizar", email }, "Pessoa autorizada."))
      form.reset();
  }

  if (!info)
    return (
      <p className="panel" role="status">
        {message}
      </p>
    );
  return (
    <fieldset className="security" disabled={busy}>
      <p className="security-status" role="status">
        {message}
      </p>

      {info.owner && (
        <section className="panel">
          <h3>Quem pode entrar</h3>
          <p>
            Cada pessoa entra com a própria conta Google. Peça que ela ative a
            verificação em duas etapas. Ao remover alguém, o acesso cai na hora.
          </p>
          <ul className="rows">
            {info.owners.map((email) => (
              <li key={email}>
                <span>
                  {email}
                  <small>Dono do painel</small>
                </span>
              </li>
            ))}
            {info.people.map((person) => (
              <li key={person.email}>
                <span>
                  {person.email}
                  <small>Autorizado em {when.format(person.created)}</small>
                </span>
                <button
                  onClick={() => {
                    if (confirm(`Remover o acesso de ${person.email}?`))
                      send(
                        { action: "remover", email: person.email },
                        "Acesso removido.",
                      );
                  }}
                >
                  Remover
                </button>
              </li>
            ))}
          </ul>
          <form className="authorize" onSubmit={authorize}>
            <label>
              E-mail da conta Google
              <input type="email" name="email" required maxLength={180} />
            </label>
            <button className="primary">Autorizar</button>
          </form>
        </section>
      )}

      <section className="panel">
        <h3>Sessões abertas</h3>
        <p>Encerre qualquer sessão que você não reconheça.</p>
        <ul className="rows">
          {info.sessions.map((item) => (
            <li key={item.id}>
              <span>
                {item.device}
                <small>
                  {item.email}, desde {when.format(item.created)}
                </small>
              </span>
              {item.current ? (
                <em>Este aparelho</em>
              ) : (
                <button
                  onClick={() =>
                    send(
                      { action: "encerrar", id: item.id },
                      "Sessão encerrada.",
                    )
                  }
                >
                  Encerrar
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h3>Histórico da loja</h3>
        <p>
          Cada vez que alguém salva, a versão anterior fica guardada. Restaurar
          cria uma versão nova, sem apagar as outras.
        </p>
        {!info.history.length && <p>Nenhuma alteração salva até agora.</p>}
        <ul className="rows">
          {info.history.map((item) => (
            <li key={item.version}>
              <span>
                {item.changes.slice(0, 4).join("; ") || "Sem mudanças"}
                {item.changes.length > 4 &&
                  ` e mais ${item.changes.length - 4}`}
                <small>
                  Versão {item.version}
                  {item.author &&
                    `, por ${item.author} em ${when.format(item.created)}`}
                </small>
              </span>
              {item.version === version ? (
                <em>No ar</em>
              ) : (
                <button
                  onClick={() => {
                    if (
                      confirm(
                        `Restaurar a versão ${item.version} na loja?` +
                          (dirty
                            ? " As alterações que você ainda não salvou serão perdidas."
                            : ""),
                      )
                    )
                      send(
                        {
                          action: "restaurar",
                          version: item.version,
                          current: version,
                        },
                        "Versão restaurada.",
                      );
                  }}
                >
                  Restaurar
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h3>Registro de acessos</h3>
        <p>
          {info.alerts
            ? "Cada nova entrada também gera um aviso por e-mail."
            : "O aviso por e-mail a cada entrada está desligado."}
        </p>
        <ul className="rows">
          {info.events.map((item) => (
            <li key={item.id}>
              <span>
                {item.email}
                <small>
                  {kinds[item.kind] ?? item.kind}
                  {["entrou", "recusado"].includes(item.kind) ? ", " : " "}
                  {item.detail}
                </small>
              </span>
              <time>{when.format(item.created)}</time>
            </li>
          ))}
        </ul>
      </section>
    </fieldset>
  );
}
