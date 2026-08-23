import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const rootDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

function parseEnvironment(source) {
  return Object.fromEntries(
    source
      .split(/\r?\n/u)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"))
      .map((line) => {
        const separator = line.indexOf("=");
        if (separator < 1) return [];
        const key = line.slice(0, separator).trim();
        const value = line.slice(separator + 1).trim().replace(/^(?:"(.*)"|'(.*)')$/u, "$1$2");
        return [key, value];
      })
      .filter((entry) => entry.length === 2),
  );
}

async function readLocalEnvironment() {
  try {
    return parseEnvironment(await readFile(resolve(rootDirectory, ".env.local"), "utf8"));
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return {};
    throw error;
  }
}

export async function loadConfig() {
  const local = await readLocalEnvironment();
  const value = (key) => process.env[key] ?? local[key];
  const isProduction = process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
  const useLocalDataStore = !isProduction && process.env.USE_LOCAL_DATA_STORE === "1";
  const config = {
    adminPassword: value("ADMIN_PASSWORD"),
    databaseUrl: useLocalDataStore ? undefined : value("DATABASE_URL"),
    rateLimitSecret: value("RATE_LIMIT_SECRET") ?? "local-development-rate-limit-secret",
    isProduction,
  };

  const required = [
    ["ADMIN_PASSWORD", config.adminPassword],
    ...(isProduction ? [
      ["DATABASE_URL", config.databaseUrl],
      ["RATE_LIMIT_SECRET", value("RATE_LIMIT_SECRET")],
    ] : []),
  ];
  const missing = required.filter(([, configured]) => !configured).map(([key]) => key);
  if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  return config;
}
