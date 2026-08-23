import { neon } from "@neondatabase/serverless";

let cachedUrl;
let cachedClient;

export function createDatabase(databaseUrl) {
  if (!databaseUrl) return undefined;
  if (!cachedClient || cachedUrl !== databaseUrl) {
    cachedUrl = databaseUrl;
    cachedClient = neon(databaseUrl);
  }
  return cachedClient;
}
