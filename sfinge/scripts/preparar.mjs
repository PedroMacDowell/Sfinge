import { copyFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 13))
  throw Error("Instale o Node.js 22.13 ou superior.");

function npm(...args) {
  const [command, rest] =
    process.platform === "win32"
      ? ["cmd.exe", ["/d", "/c", "npm.cmd", ...args]]
      : ["npm", args];
  const result = spawnSync(command, rest, { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
if (!existsSync("node_modules/openid-client")) npm("ci", "--no-audit");
npm("run", "build");
if (!existsSync(".env.local")) {
  copyFileSync(".env.example", ".env.local");
  console.log("\nArquivo sfinge/.env.local criado.");
  console.log("Preencha GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET e ADMIN_EMAILS para usar o painel.");
}
console.log("\nInstalação concluída.");
