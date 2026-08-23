import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createAuthStore } from "./auth-store.mjs";
import { createPublicSiteStore } from "./public-site-store.mjs";
import { createApiHandler } from "./server.mjs";

async function withApi(run) {
  const directory = await mkdtemp(join(tmpdir(), "builder-os-api-"));
  const handler = createApiHandler({
    config: { adminPassword: "admin-test-password", rateLimitSecret: "test-rate-limit-secret", isProduction: false },
    authStore: createAuthStore(),
    publicSiteStore: createPublicSiteStore(directory),
  });
  const server = createServer(handler);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  try {
    await run({ baseUrl: `http://127.0.0.1:${port}` });
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await rm(directory, { recursive: true, force: true });
  }
}

async function login(baseUrl, password, address = "203.0.113.7") {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Forwarded-For": address },
    body: JSON.stringify({ password }),
  });
  return { response, cookie: response.headers.get("set-cookie")?.split(";")[0] };
}

test("health and public project endpoints are available without authentication", async () => {
  await withApi(async ({ baseUrl }) => {
    assert.deepEqual(await (await fetch(`${baseUrl}/api/health`)).json(), { status: "ok" });
    const response = await fetch(`${baseUrl}/api/public/projects`);
    assert.equal(response.status, 200);
    const { projects } = await response.json();
    assert.ok(projects.length >= 2);
    assert.ok(projects.every((project) => project.published));
  });
});

test("admin authentication creates and clears a protected session", async () => {
  await withApi(async ({ baseUrl }) => {
    assert.equal((await login(baseUrl, "wrong-password", "203.0.113.8")).response.status, 401);
    const { response, cookie } = await login(baseUrl, "admin-test-password", "203.0.113.9");
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { role: "admin" });
    assert.deepEqual(await (await fetch(`${baseUrl}/api/auth/session`, { headers: { Cookie: cookie } })).json(), { role: "admin" });
    assert.equal((await fetch(`${baseUrl}/api/auth/logout`, { method: "POST", headers: { Cookie: cookie } })).status, 204);
  });
});

test("admin can persist project order and visibility", async () => {
  await withApi(async ({ baseUrl }) => {
    assert.equal((await fetch(`${baseUrl}/api/admin/public-projects`)).status, 401);
    const { cookie } = await login(baseUrl, "admin-test-password");
    const projects = (await (await fetch(`${baseUrl}/api/admin/public-projects`, { headers: { Cookie: cookie } })).json()).projects;
    const next = [{ ...projects[1], published: false }, projects[0], ...projects.slice(2)];
    const save = await fetch(`${baseUrl}/api/admin/public-projects`, {
      method: "PUT",
      headers: { Cookie: cookie, "Content-Type": "application/json" },
      body: JSON.stringify({ projects: next }),
    });
    assert.equal(save.status, 200);
    const visible = (await (await fetch(`${baseUrl}/api/public/projects`)).json()).projects;
    assert.equal(visible.some((project) => project.id === projects[1].id), false);
    assert.equal(visible[0].id, projects[0].id);
  });
});

test("project writes reject unsafe evidence links", async () => {
  await withApi(async ({ baseUrl }) => {
    const { cookie } = await login(baseUrl, "admin-test-password");
    const response = await fetch(`${baseUrl}/api/admin/public-projects`, {
      method: "PUT",
      headers: { Cookie: cookie, "Content-Type": "application/json" },
      body: JSON.stringify({ projects: [{
        id: "unsafe-project", published: true, name: "Unsafe", label: "Test", description: "Test project",
        outcome: "None", tags: [], status: "prototype", statusLabel: "Prototype",
        links: [{ label: "Site", href: "javascript:alert(1)", kind: "live" }],
      }] }),
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "invalid_public_projects" });
  });
});

test("admin can persist writing and notes while public endpoints expose only published content", async () => {
  await withApi(async ({ baseUrl }) => {
    const { cookie } = await login(baseUrl, "admin-test-password");
    const writing = [
      { id: "draft", kind: "writing", published: false, title: "", slug: "", section: "", summary: "", body: "", tags: [] },
      { id: "published", kind: "writing", published: true, title: "Yayın", slug: "yayin", section: "Ürün", summary: "Yayın özeti", body: "İlk paragraf.", tags: ["MVP"], date: "2026-08-23" },
    ];
    const saveWriting = await fetch(`${baseUrl}/api/admin/public-writing`, {
      method: "PUT", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: JSON.stringify({ entries: writing }),
    });
    assert.equal(saveWriting.status, 200);
    assert.deepEqual((await (await fetch(`${baseUrl}/api/public/writing`)).json()).entries.map((entry) => entry.slug), ["yayin"]);

    const note = { id: "note-one", kind: "note", published: true, title: "Karar destek", slug: "karar-destek", section: "Karar Destek Sistemleri", summary: "Ders özeti", body: "Ders metni", tags: [], term: "3. sınıf" };
    assert.equal((await fetch(`${baseUrl}/api/admin/public-notes`, {
      method: "PUT", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: JSON.stringify({ entries: [note] }),
    })).status, 200);
  });
});

test("five failed passwords trigger the rate limit", async () => {
  await withApi(async ({ baseUrl }) => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      assert.equal((await login(baseUrl, "wrong-password", "203.0.113.10")).response.status, 401);
    }
    assert.equal((await login(baseUrl, "admin-test-password", "203.0.113.10")).response.status, 429);
  });
});
