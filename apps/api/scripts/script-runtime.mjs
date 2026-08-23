import { createDatabase } from "../database.mjs";
import { loadConfig } from "../config.mjs";

export async function requireDatabase() {
  const config = await loadConfig();
  if (!config.databaseUrl) throw new Error("DATABASE_URL is required for database scripts.");
  return createDatabase(config.databaseUrl);
}
