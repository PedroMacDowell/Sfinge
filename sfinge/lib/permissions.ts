import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { database } from "./db";
import { isSecure, owners, siteOrigin } from "./settings";

const ttl = 8 * 60 * 60;
const keepEvents = 180 * 24 * 60 * 60 * 1000;

export type Manager = { email: string; owner: boolean; session: string };
export type EventKind =
  | "entrou"
  | "recusado"
  | "autorizou"
  | "removeu"
  | "encerrou";

export const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");

// O prefixo __Host- impede que outro subdomínio grave este cookie.
export const cookieName = (name: string) =>
  (isSecure() ? "__Host-" : "") + "sfinge_" + name;

/** Confere a sessão e a lista de autorizados no banco a cada pedido. */
export async function currentManager(): Promise<Manager | null> {
  const value = (await cookies()).get(cookieName("session"))?.value;
  if (!value) return null;
  const id = digest(value);
  const db = await database();
  const { rows } = await db.execute({
    sql: `SELECT s.email, p.email AS listed FROM sessions s
      LEFT JOIN people p ON p.email = s.email
      WHERE s.id = ? AND s.created > ?`,
    args: [id, Date.now() - ttl * 1000],
  });
  if (!rows.length) return null;
  const email = String(rows[0].email);
  const owner = owners().includes(email);
  return owner || rows[0].listed ? { email, owner, session: id } : null;
}

/** Decide se a conta Google que acabou de se identificar pode entrar. */
export async function admits(email: string, googleId: string) {
  const db = await database();
  if (!owners().includes(email)) {
    const { rows } = await db.execute({
      sql: "SELECT 1 FROM people WHERE email = ?",
      args: [email],
    });
    if (!rows.length) return false;
  }
  await db.execute({
    sql: "INSERT OR IGNORE INTO identities (email, google_id, created) VALUES (?, ?, ?)",
    args: [email, googleId, Date.now()],
  });
  const { rows } = await db.execute({
    sql: "SELECT google_id FROM identities WHERE email = ?",
    args: [email],
  });
  return rows[0]?.google_id === googleId;
}

export async function startSession(email: string, device: string) {
  const jar = await cookies();
  const previous = jar.get(cookieName("session"))?.value;
  const value = randomBytes(32).toString("base64url");
  const db = await database();
  await db.batch(
    [
      {
        sql: "DELETE FROM sessions WHERE created <= ? OR id = ?",
        args: [Date.now() - ttl * 1000, previous ? digest(previous) : ""],
      },
      {
        sql: "INSERT INTO sessions (id, email, device, created) VALUES (?, ?, ?, ?)",
        args: [digest(value), email, device, Date.now()],
      },
    ],
    "write",
  );
  jar.set(cookieName("session"), value, {
    httpOnly: true,
    secure: isSecure(),
    sameSite: "strict",
    path: "/",
    maxAge: ttl,
  });
}
export async function endSession() {
  const jar = await cookies();
  const value = jar.get(cookieName("session"))?.value;
  if (value) {
    const db = await database();
    await db.execute({
      sql: "DELETE FROM sessions WHERE id = ?",
      args: [digest(value)],
    });
  }
  jar.set(cookieName("session"), "", {
    httpOnly: true,
    secure: isSecure(),
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}

export async function record(kind: EventKind, email: string, detail: string) {
  const db = await database();
  await db.batch(
    [
      {
        sql: "DELETE FROM events WHERE created < ?",
        args: [Date.now() - keepEvents],
      },
      {
        sql: "INSERT INTO events (kind, email, detail, created) VALUES (?, ?, ?, ?)",
        args: [kind, email, detail, Date.now()],
      },
    ],
    "write",
  );
}

/** Conta tentativas por chave e devolve false ao passar do limite. */
export async function withinLimit(key: string, max: number, minutes: number) {
  const now = Date.now();
  const db = await database();
  const { rows } = await db.execute({
    sql: `INSERT INTO attempts (key, count, reset) VALUES (?, 1, ?)
      ON CONFLICT (key) DO UPDATE SET
        count = CASE WHEN reset <= ? THEN 1 ELSE count + 1 END,
        reset = CASE WHEN reset <= ? THEN excluded.reset ELSE reset END
      RETURNING count`,
    args: [key, now + minutes * 60_000, now, now],
  });
  await db.execute({
    sql: "DELETE FROM attempts WHERE reset <= ?",
    args: [now],
  });
  return Number(rows[0].count) <= max;
}
// Só o proxy mais próximo é confiável; o resto do cabeçalho vem do visitante.
export function visitor(req: Request) {
  const address = process.env.VERCEL
    ? req.headers.get("x-real-ip")
    : req.headers.get("x-forwarded-for")?.split(",").pop()?.trim();
  return digest(address || "desconhecido");
}
export function device(req: Request) {
  const agent = req.headers.get("user-agent") ?? "";
  const pick = (options: [RegExp, string][], other: string) =>
    options.find(([pattern]) => pattern.test(agent))?.[1] ?? other;
  const browser = pick(
    [
      [/Edg/, "Edge"],
      [/OPR|Opera/, "Opera"],
      [/SamsungBrowser/, "Samsung Internet"],
      [/Firefox|FxiOS/, "Firefox"],
      [/Chrome|CriOS/, "Chrome"],
      [/Safari/, "Safari"],
    ],
    "Navegador",
  );
  const system = pick(
    [
      [/Windows/, "Windows"],
      [/iPhone/, "iPhone"],
      [/iPad/, "iPad"],
      [/Android/, "Android"],
      [/Mac OS/, "Mac"],
      [/Linux/, "Linux"],
    ],
    "aparelho desconhecido",
  );
  return browser + " no " + system;
}

/** Só aceita alterações feitas pelo próprio painel (proteção contra CSRF). */
export function sameSite(req: Request) {
  return (
    req.headers.get("x-sfinge") === "admin" &&
    req.headers.get("origin") === siteOrigin()
  );
}
export const reject = () =>
  Response.json({ error: "Acesso restrito." }, { status: 403 });
