import "server-only";

// Configuração lida do ambiente. Veja .env.example.
export function siteOrigin() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return new URL(
    process.env.APP_URL ||
      (vercel ? "https://" + vercel : "http://localhost:5173"),
  ).origin;
}
export const isSecure = () => siteOrigin().startsWith("https:");

/** Donos do painel: entram sempre e são os únicos que liberam outras pessoas. */
export function owners() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

/** Na Vercel o disco não guarda nada, então o banco remoto é obrigatório. */
export const hasDatabase = () =>
  !!process.env.TURSO_DATABASE_URL || !process.env.VERCEL;

export function missingSettings() {
  return [
    !process.env.GOOGLE_CLIENT_ID && "GOOGLE_CLIENT_ID",
    !process.env.GOOGLE_CLIENT_SECRET && "GOOGLE_CLIENT_SECRET",
    !owners().length && "ADMIN_EMAILS",
    !hasDatabase() && "TURSO_DATABASE_URL",
  ].filter((name) => name !== false);
}
