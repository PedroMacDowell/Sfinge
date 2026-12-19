import { cookies } from "next/headers";
import { beginLogin } from "@/lib/google";
import { cookieName, visitor, withinLimit } from "@/lib/permissions";
import { isSecure, missingSettings, siteOrigin } from "@/lib/settings";

export const dynamic = "force-dynamic";
const back = (error: string) =>
  Response.redirect(siteOrigin() + "/admin?erro=" + error, 303);

export async function GET(req: Request) {
  const missing = missingSettings();
  if (missing.length) {
    console.error("Login do painel sem configuração: " + missing.join(", "));
    return back("configuracao");
  }
  if (!(await withinLimit("login:" + visitor(req), 20, 10)))
    return back("limite");
  try {
    const { flow, url } = await beginLogin();
    (await cookies()).set(cookieName("login"), JSON.stringify(flow), {
      httpOnly: true,
      secure: isSecure(),
      sameSite: "lax",
      path: "/",
      maxAge: 600,
    });
    return Response.redirect(url, 303);
  } catch (error) {
    console.error("Falha ao iniciar o login com Google:", error);
    return back("falha");
  }
}
