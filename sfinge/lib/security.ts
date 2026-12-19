import "server-only";
import { hasAlerts } from "./alert";
import { database } from "./db";
import { type Manager } from "./permissions";
import { owners } from "./settings";

/** Dados da aba Segurança. Quem não é dono vê apenas os próprios acessos. */
export async function securityOverview({ email, owner, session }: Manager) {
  const db = await database();
  const mine = owner ? "" : "WHERE email = ?";
  const args = owner ? [] : [email];
  const [people, sessions, events, history] = await db.batch(
    [
      "SELECT email, author, created FROM people ORDER BY email",
      {
        sql: `SELECT id, email, device, created FROM sessions ${mine} ORDER BY created DESC`,
        args,
      },
      {
        sql: `SELECT id, kind, email, detail, created FROM events ${mine} ORDER BY id DESC LIMIT 30`,
        args,
      },
      "SELECT version, changes, author, created FROM history ORDER BY version DESC LIMIT 50",
    ],
    "read",
  );
  return {
    email,
    owner,
    alerts: hasAlerts(),
    owners: owner ? owners() : [],
    people: owner
      ? people.rows.map((r) => ({
          email: String(r.email),
          author: String(r.author),
          created: Number(r.created),
        }))
      : [],
    sessions: sessions.rows.map((r) => ({
      id: String(r.id),
      email: String(r.email),
      device: String(r.device),
      created: Number(r.created),
      current: r.id === session,
    })),
    events: events.rows.map((r) => ({
      id: Number(r.id),
      kind: String(r.kind),
      email: String(r.email),
      detail: String(r.detail),
      created: Number(r.created),
    })),
    history: history.rows.map((r) => ({
      version: Number(r.version),
      changes: JSON.parse(String(r.changes)) as string[],
      author: String(r.author),
      created: Number(r.created),
    })),
  };
}
export type SecurityOverview = Awaited<ReturnType<typeof securityOverview>>;
