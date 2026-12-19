import { after } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { warnLogin } from "@/lib/alert";
import { finishLogin } from "@/lib/google";
import {
  admits,
  cookieName,
  device,
  record,
  startSession,
  visitor,
  withinLimit,
} from "@/lib/permissions";
import { isSecure, missingSettings, siteOrigin } from "@/lib/settings";

export const dynamic = "force-dynamic";
const flowSchema = z.object({
  state: z.string().min(1),
  nonce: z.string().min(1),
  verifier: z.string().min(1),
});
const back = (error: string) =>
  Response.redirect(siteOrigin() + "/admin?erro=" + error, 303);

function readFlow(value = "") {
  try {
    return flowSchema.parse(JSON.parse(value));
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  if (missingSettings().length) return back("configuracao");
  if (!(await withinLimit("retorno:" + visitor(req), 20, 10)))
    return back("limite");
  const jar = await cookies();
  const flow = readFlow(jar.get(cookieName("login"))?.value);
  // Cada tentativa vale uma única vez.
  jar.set(cookieName("login"), "", {
    httpOnly: true,
    secure: isSecure(),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  const { search, searchParams } = new URL(req.url);
  if (!flow) return back("expirado");
  if (searchParams.get("error") === "access_denied") return back("cancelado");

  let identity;
  try {
    identity = await finishLogin(search, flow);
  } catch (error) {
    console.error("Login com Google recusado:", error);
    return back("falha");
  }
  const { email, googleId, verified } = identity;
  const from = device(req);
  if (!verified || !(await admits(email, googleId))) {
    await record("recusado", email, from);
    return back("recusado");
  }
  await startSession(email, from);
  await record("entrou", email, from);
  after(() => warnLogin(email, from));

  // O cookie da sessão é SameSite=Strict: o navegador só o envia se a ida ao
  // painel partir do próprio site, por isso esta página intermediária.
  return new Response(
    `<!doctype html><html lang="pt-BR"><meta charset="utf-8">
<meta http-equiv="refresh" content="0;url=/admin"><title>Entrando | Sfinge</title>
<p>Entrando no painel. <a href="/admin">Continuar</a></p></html>`,
    {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
        "Referrer-Policy": "no-referrer",
      },
    },
  );
}
