import "server-only";

import fs from "node:fs";
import path from "node:path";

function readNamedVarFromFile(fileName: string, name: string) {
  const envPath = path.join(process.cwd(), fileName);
  if (!fs.existsSync(envPath)) return undefined;

  const prefix = `${name}=`;
  const exportPrefix = `export ${name}=`;

  const line = fs
    .readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .find((entry) => {
      const t = entry.trim();
      return t.startsWith(prefix) || t.startsWith(exportPrefix);
    });

  if (!line) return undefined;
  const trimmed = line.trim();
  const raw = trimmed.startsWith("export ")
    ? trimmed.slice(exportPrefix.length).trim()
    : trimmed.slice(prefix.length).trim();

  return raw.replace(/^["']|["']$/g, "");
}

export function readEnvFileValue(name: string) {
  return readNamedVarFromFile(".env", name);
}

/** Next.js convention: `.env.local` overrides `.env` — check both for server reads. */
export function readEnvFromProject(name: string) {
  return readNamedVarFromFile(".env.local", name) ?? readNamedVarFromFile(".env", name);
}

export function getNotificationEmailFromEnv() {
  return process.env.NOTIFICATION_EMAIL || readEnvFromProject("NOTIFICATION_EMAIL");
}
