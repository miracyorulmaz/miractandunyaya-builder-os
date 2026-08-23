import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createAuthStore, SESSION_LIFETIME_SECONDS } from "./auth-store.mjs";
import { loadConfig, rootDirectory } from "./config.mjs";
import { createDatabase } from "./database.mjs";
import { contentEntriesAreValid, createPublicSiteStore, projectsAreValid } from "./public-site-store.mjs";

function json(response, statusCode, body, headers = {}) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...headers,
  });
  response.end(statusCode === 204 ? undefined : JSON.stringify(body));
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 1_000_000) throw Object.assign(new Error("payload_too_large"), { statusCode: 413 });
    chunks.push(chunk);
  }
  const source = Buffer.concat(chunks).toString("utf8");
  try {
    return source ? JSON.parse(source) : {};
  } catch {
    throw Object.assign(new Error("invalid_json"), { statusCode: 400 });
  }
}

function parseCookies(request) {
  return Object.fromEntries((request.headers.cookie ?? "").split(";").map((part) => part.trim()).filter(Boolean).map((part) => {
    const separator = part.indexOf("=");
    return [part.slice(0, separator), decodeURIComponent(part.slice(separator + 1))];
  }));
}

function sessionCookie(sessionId, secure) {
  return `md_session=${encodeURIComponent(sessionId)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_LIFETIME_SECONDS}${secure ? "; Secure" : ""}`;
}

function expiredCookie(secure) {
  return `md_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? "; Secure" : ""}`;
}

function passwordsMatch(input, expected) {
  const inputBuffer = Buffer.from(input, "utf8");
  const expectedBuffer = Buffer.from(expected, "utf8");
  return inputBuffer.length === expectedBuffer.length && timingSafeEqual(inputBuffer, expectedBuffer);
}

function clientRateKey(request, secret) {
  const forwarded = request.headers["x-forwarded-for"];
  const address = (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0])?.trim()
    || request.socket?.remoteAddress
    || "unknown";
  return createHmac("sha256", secret).update(address, "utf8").digest("hex");
}

export function createApiHandler({ config, authStore, publicSiteStore }) {
  async function currentSession(request) {
    return authStore.getSession(parseCookies(request).md_session);
  }

  async function requireAdmin(request, response) {
    const session = await currentSession(request);
    if (!session || session.role !== "admin") {
      json(response, 401, { error: "unauthorized" });
      return false;
    }
    return true;
  }

  return async function handler(request, response) {
    const url = new URL(request.url ?? "/", "http://127.0.0.1:8787");
    try {
      if (request.method === "GET" && url.pathname === "/api/health") {
        return json(response, 200, { status: "ok" });
      }

      if (request.method === "POST" && url.pathname === "/api/auth/login") {
        const rateKey = clientRateKey(request, config.rateLimitSecret);
        if (!(await authStore.rateLimitAllows(rateKey))) return json(response, 429, { error: "too_many_attempts" });
        const { password } = await readJson(request);
        if (typeof password !== "string" || password.length > 256 || !passwordsMatch(password, config.adminPassword)) {
          await authStore.recordFailedAttempt(rateKey);
          return json(response, 401, { error: "invalid_credentials" });
        }
        await authStore.clearAttempts(rateKey);
        const sessionId = await authStore.createSession();
        return json(response, 200, { role: "admin" }, { "Set-Cookie": sessionCookie(sessionId, config.isProduction) });
      }

      if (request.method === "POST" && url.pathname === "/api/auth/logout") {
        await authStore.deleteSession(parseCookies(request).md_session);
        return json(response, 204, {}, { "Set-Cookie": expiredCookie(config.isProduction) });
      }

      if (request.method === "GET" && url.pathname === "/api/auth/session") {
        const session = await currentSession(request);
        return json(response, 200, { role: session?.role === "admin" ? "admin" : null });
      }

      if (request.method === "GET" && url.pathname === "/api/public/projects") {
        return json(response, 200, { projects: await publicSiteStore.getProjects() }, {
          "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
        });
      }

      if (request.method === "GET" && url.pathname === "/api/admin/public-projects") {
        if (!(await requireAdmin(request, response))) return;
        return json(response, 200, { projects: await publicSiteStore.getProjects({ includeDrafts: true }) });
      }

      if (request.method === "PUT" && url.pathname === "/api/admin/public-projects") {
        if (!(await requireAdmin(request, response))) return;
        const { projects } = await readJson(request);
        if (!projectsAreValid(projects)) return json(response, 400, { error: "invalid_public_projects" });
        return json(response, 200, { projects: await publicSiteStore.replaceProjects(projects) });
      }

      const publicContentMatch = url.pathname.match(/^\/api\/public\/(writing|notes)$/u);
      if (request.method === "GET" && publicContentMatch) {
        const kind = publicContentMatch[1] === "writing" ? "writing" : "note";
        return json(response, 200, { entries: await publicSiteStore.getContent(kind) }, {
          "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
        });
      }

      const adminContentMatch = url.pathname.match(/^\/api\/admin\/public-(writing|notes)$/u);
      if (adminContentMatch) {
        if (!(await requireAdmin(request, response))) return;
        const kind = adminContentMatch[1] === "writing" ? "writing" : "note";
        if (request.method === "GET") {
          return json(response, 200, { entries: await publicSiteStore.getContent(kind, { includeDrafts: true }) });
        }
        if (request.method === "PUT") {
          const { entries } = await readJson(request);
          if (!contentEntriesAreValid(entries, kind)) return json(response, 400, { error: "invalid_public_content" });
          return json(response, 200, { entries: await publicSiteStore.replaceContent(kind, entries) });
        }
      }

      return json(response, 404, { error: "not_found" });
    } catch (error) {
      if (error?.statusCode) return json(response, error.statusCode, { error: error.message });
      console.error(error instanceof Error ? error.message : "server_error");
      return json(response, 500, { error: "server_error" });
    }
  };
}

let handlerPromise;

async function getHandler() {
  if (!handlerPromise) {
    handlerPromise = (async () => {
      const config = await loadConfig();
      const sql = createDatabase(config.databaseUrl);
      return createApiHandler({
        config,
        authStore: createAuthStore({ sql }),
        publicSiteStore: createPublicSiteStore(rootDirectory, sql),
      });
    })();
  }
  return handlerPromise;
}

export default async function handler(request, response) {
  try {
    return (await getHandler())(request, response);
  } catch (error) {
    console.error(error instanceof Error ? error.message : "backend_configuration_error");
    return json(response, 503, { error: "backend_configuration_error" });
  }
}

const isLocalEntryPoint = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isLocalEntryPoint) {
  createServer(await getHandler()).listen(8787, "127.0.0.1", () => {
    console.log("Builder OS API listening on http://127.0.0.1:8787");
  });
}
