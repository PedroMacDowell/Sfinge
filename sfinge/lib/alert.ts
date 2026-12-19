import "server-only";
import { owners, siteOrigin } from "./settings";

export const hasAlerts = () =>
  !!(process.env.RESEND_API_KEY && process.env.ALERT_FROM);

/** Avisa por e-mail sobre um novo acesso. Uma falha aqui não impede o login. */
export async function warnLogin(email: string, device: string) {
  if (!hasAlerts()) return;
  const when = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date());
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + process.env.RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.ALERT_FROM,
        to: [...new Set([email, ...owners()])],
        subject: "Novo acesso ao painel da Sfinge",
        text: `${email} entrou no painel em ${when}, usando ${device}.\n\nSe você não reconhece este acesso, abra ${siteOrigin()}/admin, vá em Segurança e encerre a sessão.`,
      }),
    });
    if (!res.ok) console.error("Aviso de login não enviado:", res.status);
  } catch (error) {
    console.error("Aviso de login não enviado:", error);
  }
}
