import { createHash, randomBytes } from "node:crypto";

const sessionLifetimeMs = 1000 * 60 * 60 * 12;
const rateLimitWindowMs = 1000 * 60 * 15;
const maxAttempts = 5;

function tokenHash(token) {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

function createMemoryAuthStore() {
  const sessions = new Map();
  const attempts = new Map();

  return {
    async rateLimitAllows(key) {
      const current = attempts.get(key);
      return !current || current.resetAt <= Date.now() || current.count < maxAttempts;
    },
    async recordFailedAttempt(key) {
      const current = attempts.get(key);
      const now = Date.now();
      attempts.set(key, !current || current.resetAt <= now
        ? { count: 1, resetAt: now + rateLimitWindowMs }
        : { ...current, count: current.count + 1 });
    },
    async clearAttempts(key) {
      attempts.delete(key);
    },
    async createSession() {
      const token = randomBytes(32).toString("base64url");
      sessions.set(tokenHash(token), { role: "admin", expiresAt: Date.now() + sessionLifetimeMs });
      return token;
    },
    async getSession(token) {
      if (!token) return undefined;
      const hash = tokenHash(token);
      const session = sessions.get(hash);
      if (!session || session.expiresAt <= Date.now()) {
        sessions.delete(hash);
        return undefined;
      }
      return session;
    },
    async deleteSession(token) {
      if (token) sessions.delete(tokenHash(token));
    },
  };
}

function createPostgresAuthStore(sql) {
  return {
    async rateLimitAllows(key) {
      const rows = await sql.query(
        "SELECT attempt_count, reset_at FROM login_rate_limits WHERE key_hash = $1 AND reset_at > now()",
        [key],
      );
      return !rows[0] || rows[0].attempt_count < maxAttempts;
    },
    async recordFailedAttempt(key) {
      await sql.query("DELETE FROM login_rate_limits WHERE reset_at <= now() - interval '1 day'");
      await sql.query(
        `INSERT INTO login_rate_limits (key_hash, attempt_count, reset_at)
         VALUES ($1, 1, now() + interval '15 minutes')
         ON CONFLICT (key_hash) DO UPDATE SET
           attempt_count = CASE WHEN login_rate_limits.reset_at <= now() THEN 1 ELSE login_rate_limits.attempt_count + 1 END,
           reset_at = CASE WHEN login_rate_limits.reset_at <= now() THEN now() + interval '15 minutes' ELSE login_rate_limits.reset_at END`,
        [key],
      );
    },
    async clearAttempts(key) {
      await sql.query("DELETE FROM login_rate_limits WHERE key_hash = $1", [key]);
    },
    async createSession() {
      const token = randomBytes(32).toString("base64url");
      await sql.query("DELETE FROM app_sessions WHERE expires_at <= now()");
      await sql.query(
        "INSERT INTO app_sessions (token_hash, role, expires_at) VALUES ($1, 'admin', now() + interval '12 hours')",
        [tokenHash(token)],
      );
      return token;
    },
    async getSession(token) {
      if (!token) return undefined;
      const rows = await sql.query(
        "SELECT role, expires_at FROM app_sessions WHERE token_hash = $1 AND expires_at > now()",
        [tokenHash(token)],
      );
      if (!rows[0]) return undefined;
      return { role: rows[0].role, expiresAt: new Date(rows[0].expires_at).getTime() };
    },
    async deleteSession(token) {
      if (token) await sql.query("DELETE FROM app_sessions WHERE token_hash = $1", [tokenHash(token)]);
    },
  };
}

export function createAuthStore({ sql } = {}) {
  return sql ? createPostgresAuthStore(sql) : createMemoryAuthStore();
}

export const SESSION_LIFETIME_SECONDS = sessionLifetimeMs / 1000;
