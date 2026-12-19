import { siteOrigin } from "@/lib/settings";

const messages: Record<string, string> = {
  recusado:
    "Esta conta não tem acesso ao painel. Entre com o e-mail autorizado ou peça a liberação ao responsável.",
  cancelado: "A entrada foi cancelada. Tente de novo quando quiser.",
  expirado: "O tempo para entrar acabou. Tente de novo.",
  limite: "Muitas tentativas seguidas. Aguarde 10 minutos e tente de novo.",
  falha: "Não foi possível confirmar sua conta com o Google. Tente de novo.",
  configuracao:
    "O acesso ao painel ainda não foi configurado. Fale com o responsável pelo site.",
};

export default function Login({ error }: { error: string }) {
  const message = Object.hasOwn(messages, error) ? messages[error] : "";
  return (
    <section className="panel login">
      <h2>Painel Sfinge</h2>
      <p>
        Use a conta Google autorizada para gerenciar a loja. A sessão dura 8
        horas.
      </p>
      {message && (
        <p className="login-error" role="alert">
          {message}
        </p>
      )}
      {/* O endereço completo garante que a ida e a volta usem o mesmo domínio. */}
      <a className="google" href={siteOrigin() + "/api/acesso/google"}>
        <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
        </svg>
        Entrar com Google
      </a>
    </section>
  );
}
