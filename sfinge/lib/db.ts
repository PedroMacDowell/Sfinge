import "server-only";
import { mkdirSync } from "node:fs";
import { createClient, type Client } from "@libsql/client";
import { hasDatabase } from "./settings";

const tables = [
  `CREATE TABLE IF NOT EXISTS catalog (
    id INTEGER PRIMARY KEY, version INTEGER NOT NULL, data TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS history (
    version INTEGER PRIMARY KEY, data TEXT NOT NULL, changes TEXT NOT NULL,
    author TEXT NOT NULL, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS images (
    key TEXT PRIMARY KEY, type TEXT NOT NULL, data BLOB NOT NULL,
    author TEXT NOT NULL, created INTEGER NOT NULL)`,
  // Pessoas liberadas pelo painel. Os donos vêm de ADMIN_EMAILS.
  `CREATE TABLE IF NOT EXISTS people (
    email TEXT PRIMARY KEY, author TEXT NOT NULL, created INTEGER NOT NULL)`,
  // Prende cada e-mail à primeira conta Google que entrou com ele.
  `CREATE TABLE IF NOT EXISTS identities (
    email TEXT PRIMARY KEY, google_id TEXT NOT NULL, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY, email TEXT NOT NULL, device TEXT NOT NULL,
    created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY, kind TEXT NOT NULL, email TEXT NOT NULL,
    detail TEXT NOT NULL, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS attempts (
    key TEXT PRIMARY KEY, count INTEGER NOT NULL, reset INTEGER NOT NULL)`,
];

let ready: Promise<Client> | undefined;
async function open() {
  if (!hasDatabase())
    throw new Error("Configure TURSO_DATABASE_URL para usar o banco.");
  const url = process.env.TURSO_DATABASE_URL || "file:data/sfinge.db";
  if (url === "file:data/sfinge.db") mkdirSync("data", { recursive: true });
  const client = createClient({
    url,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
  await client.batch(tables, "write");
  return client;
}
export function database() {
  ready ??= open().catch((error) => {
    ready = undefined;
    throw error;
  });
  return ready;
}
